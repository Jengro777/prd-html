#!/usr/bin/env python3
"""Browser verification for the generated WMS driver HTML prototype."""

from __future__ import annotations

import base64
import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
WMS_TOOLS = ROOT.parent / "kim-wsm-平台端" / "_tools"
sys.path.insert(0, str(WMS_TOOLS))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from cdp_inspect import WebSocket, evaluate  # noqa: E402
from generate_html import MODALS, PAGES  # noqa: E402


PORT = int(os.environ.get("CDP_PORT", "9451"))
CHROME = os.environ.get(
    "CDP_CHROME",
    "/home/Jengro/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
)
OUTPUT = Path(__file__).with_name("verify-results.json")
SCREENSHOT_DIR = Path("/tmp/wms-driver-prototype-check")


def request_json(url: str, method: str = "GET") -> dict[str, Any]:
    request = urllib.request.Request(url, method=method)
    with urllib.request.urlopen(request, timeout=10) as response:
        return json.load(response)


def create_target() -> dict[str, Any]:
    return request_json(f"http://127.0.0.1:{PORT}/json/new?about:blank", "PUT")


def close_target(target_id: str) -> None:
    try:
        request_json(f"http://127.0.0.1:{PORT}/json/close/{target_id}")
    except Exception:
        pass


CHECK_EXPRESSION = r"""
(() => {
  const visible = element => {
    if (!element || !element.offsetParent) return false;
    const style = getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden';
  };
  const modal = [...document.querySelectorAll('.ant-modal')].find(visible);
  return {
    title: document.title,
    h1: document.querySelector('h1')?.innerText || '',
    mounted: !!document.querySelector('.tos-app'),
    modalVisible: !!modal,
    modalTitle: modal?.querySelector('.ant-modal-title')?.innerText || '',
    tableCount: document.querySelectorAll('table').length,
    bodyLength: document.body.innerText.trim().length,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    errors: window.__VERIFY_ERRORS__ || [],
  };
})()
"""


def navigate_and_check(
    ws: WebSocket,
    path: Path,
    width: int,
    height: int,
    screenshot: Path | None = None,
) -> dict[str, Any]:
    ws.call(
        "Emulation.setDeviceMetricsOverride",
        {
            "width": width,
            "height": height,
            "deviceScaleFactor": 1,
            "mobile": False,
        },
        1,
    )
    ws.call("Page.navigate", {"url": path.as_uri()}, 2)
    time.sleep(1.25)
    result = evaluate(ws, CHECK_EXPRESSION, 3)
    if screenshot:
        image = ws.call(
            "Page.captureScreenshot",
            {"format": "png", "captureBeyondViewport": False},
            4,
        )
        screenshot.write_bytes(base64.b64decode(image["data"]))
    return result


def main() -> None:
    SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)
    profile = f"/tmp/wms-driver-verify-{os.getpid()}"
    browser = subprocess.Popen(
        [
            CHROME,
            "--headless=new",
            "--no-sandbox",
            "--disable-gpu",
            "--disable-dev-shm-usage",
            "--disable-background-networking",
            "--window-size=1440,1000",
            f"--remote-debugging-port={PORT}",
            f"--user-data-dir={profile}",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    results: dict[str, Any] = {}
    try:
        deadline = time.time() + 20
        while time.time() < deadline:
            try:
                request_json(f"http://127.0.0.1:{PORT}/json/list")
                break
            except Exception:
                time.sleep(0.2)

        all_entries = [
            ("index", ROOT / "index.html", False),
            *[
                (page_key, ROOT / file_name, False)
                for page_key, _, file_name in PAGES
            ],
            *[
                (modal_key, ROOT / file_name, True)
                for modal_key, _, _, file_name in MODALS
            ],
        ]

        for key, path, is_modal in all_entries:
            print(f"verify {key}", flush=True)
            target = create_target()
            ws: WebSocket | None = None
            try:
                ws = WebSocket(target["webSocketDebuggerUrl"])
                ws.call("Runtime.enable", {}, 1)
                ws.call("Page.enable", {}, 2)
                ws.call(
                    "Page.addScriptToEvaluateOnNewDocument",
                    {
                        "source": (
                            "window.__VERIFY_ERRORS__=[];"
                            "addEventListener('error',e=>window.__VERIFY_ERRORS__.push("
                            "String(e.error?.stack||e.message||e)));"
                            "addEventListener('unhandledrejection',e=>window.__VERIFY_ERRORS__"
                            ".push(String(e.reason?.stack||e.reason)));"
                        )
                    },
                    3,
                )
                shot = None
                if key in {
                    "dashboard",
                    "pickup-tasks",
                    "check-in",
                    "profile",
                    "an-edit",
                    "pickup-confirm",
                    "feedback-handle",
                    "password",
                }:
                    shot = SCREENSHOT_DIR / f"{key}.png"
                result = navigate_and_check(ws, path, 1440, 1000, shot)
                if key == "home":
                    ws.call(
                        "Emulation.setDeviceMetricsOverride",
                        {
                            "width": 390,
                            "height": 844,
                            "deviceScaleFactor": 1,
                            "mobile": True,
                        },
                        5,
                    )
                    time.sleep(0.5)
                    mobile = evaluate(ws, CHECK_EXPRESSION, 6)
                    results["home-mobile"] = mobile
                result["isModal"] = is_modal
                result["passed"] = bool(
                    (result["mounted"] or key == "index")
                    and result["bodyLength"] > 50
                    and not result["errors"]
                    and result["scrollWidth"] <= result["clientWidth"]
                    and (not is_modal or result["modalVisible"])
                )
                results[key] = result
            except Exception as error:
                results[key] = {
                    "passed": False,
                    "error": str(error),
                }
            finally:
                if ws:
                    ws.close()
                close_target(target["id"])

        results["home-mobile"]["passed"] = bool(
            results["home-mobile"]["mounted"]
            and results["home-mobile"]["bodyLength"] > 50
            and not results["home-mobile"]["errors"]
            and results["home-mobile"]["scrollWidth"]
            <= results["home-mobile"]["clientWidth"]
        )
        OUTPUT.write_text(
            json.dumps(results, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        failed = [key for key, value in results.items() if not value.get("passed")]
        print(json.dumps({"total": len(results), "failed": failed}, ensure_ascii=False))
    finally:
        browser.terminate()
        try:
            browser.wait(timeout=5)
        except subprocess.TimeoutExpired:
            browser.kill()


if __name__ == "__main__":
    main()
