#!/usr/bin/env python3
"""Read-only capture of every WMS menu route for static prototype generation."""

from __future__ import annotations

import base64
import json
import os
import re
import subprocess
import time
import urllib.request
from pathlib import Path
from typing import Any

from cdp_inspect import CHROME, PROFILE, WebSocket, evaluate


ROOT = Path(__file__).resolve().parents[1]
PLAN = json.loads((Path(__file__).with_name("menu-plan.json")).read_text(encoding="utf-8"))
OUTPUT = Path(__file__).with_name("page-captures.json")
PROGRESS = Path(__file__).with_name("capture-progress.log")
CAPTURE_DIR = Path("/tmp/wms-route-captures")
PORT = 9410
BASE_URL = "http://dev.wms.kim"


def flatten(nodes: list[dict[str, Any]], result: list[dict[str, Any]] | None = None) -> list[dict[str, Any]]:
    result = result or []
    for node in nodes:
        if node["children"]:
            flatten(node["children"], result)
        elif node.get("route") and node["route"].get("path"):
            result.append(node)
    return result


def wait_for_target() -> dict[str, Any]:
    deadline = time.time() + 25
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json", timeout=1) as response:
                targets = json.load(response)
            page = next(
                (
                    target
                    for target in targets
                    if target.get("type") == "page"
                    and target.get("url", "").startswith(BASE_URL)
                ),
                None,
            )
            if page:
                return page
        except Exception:
            pass
        time.sleep(0.25)
    raise TimeoutError("WMS browser target was not found")


def clean_text(value: str) -> str:
    return re.sub(r"\s+", " ", value or "").strip()


def collect_expression(route_path: str) -> str:
    encoded = json.dumps(route_path, ensure_ascii=False)
    return f"""
    (async () => {{
      const app = document.querySelector('#app')?.__vue_app__;
      const router = app?.config?.globalProperties?.$router;
      if (!router) return {{ok:false,error:'router unavailable'}};
      try {{
        await router.push({encoded});
      }} catch (error) {{
        return {{ok:false,error:String(error)}};
      }}
      const started = performance.now();
      while (performance.now() - started < 12000) {{
        await new Promise(resolve => setTimeout(resolve, 180));
        const visibleLoader = [...document.querySelectorAll('.el-loading-mask,.ant-spin-spinning,.cxd-Spinner')]
          .some(element => element.offsetParent && getComputedStyle(element).display !== 'none');
        if (!visibleLoader && document.body.innerText.trim().length > 120) break;
      }}
      await new Promise(resolve => setTimeout(resolve, 650));
      const visible = element => {{
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return element.offsetParent && style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
      }};
      const text = element => (element?.innerText || element?.textContent || '').replace(/\\s+/g, ' ').trim();
      const tables = [...document.querySelectorAll('table')]
        .filter(table => visible(table))
        .map(table => {{
          const headers = [...table.querySelectorAll('thead th')].map(text).filter(Boolean);
          const rows = [...table.querySelectorAll('tbody tr')]
            .filter(visible)
            .map(row => [...row.querySelectorAll('td')].map(text))
            .filter(row => row.length);
          return {{headers, rows}};
        }})
        .sort((a,b) => (b.headers.length * b.rows.length) - (a.headers.length * a.rows.length));
      const main = document.querySelector('.layout-main,.cxd-Page,.amis-scope,.el-main') || document.body;
      const mainText = text(main);
      const headings = [...main.querySelectorAll('h1,h2,h3,.cxd-Page-title,.page-title')]
        .filter(visible).map(text).filter(Boolean).slice(0,12);
      const buttons = [...main.querySelectorAll('button')]
        .filter(visible).map(text).filter(Boolean).slice(0,80);
      const inputs = [...main.querySelectorAll('input,textarea')]
        .filter(visible)
        .map(input => ({{
          placeholder: input.getAttribute('placeholder') || '',
          value: input.value || '',
          type: input.getAttribute('type') || input.tagName.toLowerCase()
        }}))
        .filter(input => input.placeholder || input.value)
        .slice(0,60);
      const labels = [...main.querySelectorAll('label,.cxd-Form-label,.ant-form-item-label')]
        .filter(visible).map(text).filter(Boolean).slice(0,80);
      return {{
        ok: true,
        href: location.href,
        title: document.title,
        headings,
        bodyText: mainText.slice(0,12000),
        buttons,
        inputs,
        labels,
        tableHeaders: tables[0]?.headers || [],
        tableRows: (tables[0]?.rows || []).slice(0,12),
        tableCount: tables.length
      }};
    }})()
    """


def main() -> None:
    CAPTURE_DIR.mkdir(parents=True, exist_ok=True)
    nodes = flatten(PLAN)
    existing = json.loads(OUTPUT.read_text(encoding="utf-8")) if OUTPUT.exists() else {}
    browser = subprocess.Popen(
        [
            CHROME,
            "--headless=new",
            "--no-sandbox",
            "--disable-gpu",
            "--disable-dev-shm-usage",
            "--force-device-scale-factor=1",
            "--window-size=1440,1000",
            f"--remote-debugging-port={PORT}",
            f"--user-data-dir={PROFILE}",
            f"{BASE_URL}/chart/home",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    ws = None
    try:
        target = wait_for_target()
        ws = WebSocket(target["webSocketDebuggerUrl"])
        ws.call("Runtime.enable", {}, 1)
        ws.call("Page.enable", {}, 2)
        time.sleep(7)
        request_id = 10
        with PROGRESS.open("w", encoding="utf-8") as progress:
            for index, node in enumerate(nodes, 1):
                route_path = node["route"]["path"]
                key = "/".join(node["path"])
                if existing.get(key, {}).get("ok"):
                    continue
                timestamp = time.strftime("%H:%M:%S")
                progress.write(f"{timestamp} [{index}/{len(nodes)}] {key} -> {route_path}\n")
                progress.flush()
                try:
                    data = evaluate(ws, collect_expression(route_path), request_id)
                    request_id += 1
                    data.update(
                        {
                            "menuPath": node["path"],
                            "route": route_path,
                            "capturedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
                        }
                    )
                    screenshot = ws.call(
                        "Page.captureScreenshot",
                        {"format": "png", "captureBeyondViewport": False},
                        request_id,
                    )
                    request_id += 1
                    safe_name = "__".join(node["path"]).replace("/", "_")
                    (CAPTURE_DIR / f"{safe_name}.png").write_bytes(
                        base64.b64decode(screenshot["data"])
                    )
                    existing[key] = data
                    print(
                        f"[{index}/{len(nodes)}] {key}: "
                        f"{len(data.get('tableHeaders', []))} columns, "
                        f"{len(data.get('buttons', []))} buttons",
                        flush=True,
                    )
                except Exception as error:
                    existing[key] = {
                        "ok": False,
                        "menuPath": node["path"],
                        "route": route_path,
                        "error": str(error),
                    }
                    print(f"[{index}/{len(nodes)}] {key}: ERROR {error}", flush=True)
                if index % 10 == 0 or index == len(nodes):
                    OUTPUT.write_text(
                        json.dumps(existing, ensure_ascii=False, indent=2) + "\n",
                        encoding="utf-8",
                    )
    finally:
        if ws:
            ws.close()
        browser.terminate()
        try:
            browser.wait(timeout=5)
        except subprocess.TimeoutExpired:
            browser.kill()
        OUTPUT.write_text(
            json.dumps(existing, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )


if __name__ == "__main__":
    main()
