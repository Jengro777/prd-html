#!/usr/bin/env python3
"""Capture the WMS driver-site pages for static prototype generation."""

from __future__ import annotations

import base64
import json
import os
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
WMS_TOOLS = ROOT.parent / "kim-wsm-平台端" / "_tools"
sys.path.insert(0, str(WMS_TOOLS))

PORT = int(os.environ.get("CDP_PORT", "9444"))
os.environ["CDP_PORT"] = str(PORT)

from cdp_inspect import WebSocket, evaluate, wait_for_browser  # noqa: E402


BASE_URL = "http://dev.wms.kim"
CHROME = os.environ.get(
    "CDP_CHROME",
    "/home/Jengro/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
)
PROFILE = os.environ.get("CDP_PROFILE", "/tmp/wms-profile-clone")
PER_PAGE_WAIT = float(os.environ.get("CDP_WAIT_PER_PAGE", "8"))
CAPTURE_DIR = Path("/tmp/wms-driver-pages")
OUTPUT = Path(__file__).with_name("page-captures.json")

PAGES = [
    (46, "首页"),
    (2314, "数据大屏"),
    (2315, "送货任务"),
    (2316, "提货任务"),
    (2317, "司机签到"),
    (2318, "排队查看"),
    (2319, "送货记录"),
    (2320, "提货记录"),
    (2322, "反馈/投诉"),
    (2323, "个人中心"),
]
PAGE_IDS = {
    int(value)
    for value in os.environ.get("CDP_PAGE_IDS", "").split(",")
    if value.strip().isdigit()
}
if PAGE_IDS:
    PAGES = [page for page in PAGES if page[0] in PAGE_IDS]


COLLECT_EXPRESSION = r"""
(async () => {
  const visible = element => {
    if (!element || !element.offsetParent) return false;
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden'
      && rect.width > 0 && rect.height > 0;
  };
  const text = element => (
    element?.innerText || element?.textContent || ''
  ).replace(/\s+/g, ' ').trim();
  const main = document.querySelector(
    '.layout-main,.cxd-Page,.amis-scope,.el-main'
  ) || document.body;
  const tables = [...document.querySelectorAll('table')]
    .filter(visible)
    .map(table => ({
      headers: [...table.querySelectorAll('thead th')].map(text).filter(Boolean),
      rows: [...table.querySelectorAll('tbody tr')]
        .filter(visible)
        .map(row => [...row.querySelectorAll('td')].map(text))
        .filter(row => row.length),
    }))
    .sort((a, b) => (b.headers.length * b.rows.length) - (a.headers.length * a.rows.length));
  const buttons = [...main.querySelectorAll('button')]
    .filter(visible)
    .map(button => ({
      text: text(button),
      className: button.className || '',
      title: button.getAttribute('title') || '',
      disabled: button.disabled,
    }))
    .filter(button => button.text || button.title)
    .slice(0, 150);
  const inputs = [...main.querySelectorAll('input,textarea')]
    .filter(visible)
    .map(input => ({
      placeholder: input.getAttribute('placeholder') || '',
      value: input.value || '',
      type: input.getAttribute('type') || input.tagName.toLowerCase(),
      readOnly: input.readOnly,
      disabled: input.disabled,
    }))
    .filter(input => input.placeholder || input.value || input.type !== 'text')
    .slice(0, 120);
  const labels = [...main.querySelectorAll('label,.cxd-Form-label,.el-form-item__label')]
    .filter(visible)
    .map(text)
    .filter(Boolean)
    .slice(0, 150);
  const modals = [...document.querySelectorAll(
    '.cxd-Modal,.cxd-Dialog,.el-dialog,.ant-modal,.amis-dialog'
  )]
    .filter(visible)
    .map(modal => ({
      title: text(modal.querySelector('.cxd-Modal-header,.cxd-Dialog-header,.el-dialog__title,.ant-modal-title')),
      text: text(modal).slice(0, 5000),
      buttons: [...modal.querySelectorAll('button')].filter(visible).map(text).filter(Boolean),
    }));
  const activeMenu = [...document.querySelectorAll(
    'a.menu-item.is-active,.menu-item.is-active'
  )].map(text).filter(Boolean);
  const amisComponent = window.amisScoped;

  return {
    ok: true,
    href: location.href,
    title: document.title,
    headings: [...main.querySelectorAll('h1,h2,h3,.cxd-Page-title')]
      .filter(visible).map(text).filter(Boolean).slice(0, 20),
    activeMenu,
    bodyText: text(main).slice(0, 30000),
    buttons,
    inputs,
    labels,
    tables,
    modals,
    amisDebug: {
      type: typeof amisComponent,
      ownKeys: amisComponent && typeof amisComponent === 'object'
        ? Object.keys(amisComponent).slice(0, 80)
        : [],
    },
  };
})()
"""

def launch_browser() -> subprocess.Popen[bytes]:
    args = [
        CHROME,
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        "--disable-dev-shm-usage",
        "--ignore-certificate-errors",
        "--disable-features="
        "HttpsFirstModeV2,HttpsFirstBalancedModeAutoEnable,HttpsUpgrades",
        "--force-device-scale-factor=1",
        "--window-size=1440,1000",
        f"--remote-debugging-port={PORT}",
        f"--user-data-dir={PROFILE}",
        f"{BASE_URL}/site/user/amis/amis-engine/46",
    ]
    return subprocess.Popen(
        args,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def create_target(url: str) -> dict[str, Any]:
    endpoint = (
        f"http://127.0.0.1:{PORT}/json/new?"
        f"{urllib.parse.quote(url, safe=':/?=&')}"
    )
    request = urllib.request.Request(endpoint, method="PUT")
    with urllib.request.urlopen(request, timeout=10) as response:
        return json.load(response)


def close_target(target_id: str) -> None:
    endpoint = f"http://127.0.0.1:{PORT}/json/close/{target_id}"
    try:
        with urllib.request.urlopen(endpoint, timeout=5):
            pass
    except Exception:
        pass


def capture() -> None:
    CAPTURE_DIR.mkdir(parents=True, exist_ok=True)
    browser = launch_browser()
    ws: WebSocket | None = None
    result: dict[str, Any] = {}
    try:
        target = wait_for_browser()
        ws = WebSocket(target["webSocketDebuggerUrl"])
        ws.call("Runtime.enable", {}, 1)
        ws.call("Page.enable", {}, 2)
        time.sleep(10)

        for page_id, page_name in PAGES:
            href = f"{BASE_URL}/site/user/amis/amis-engine/{page_id}"
            print(f"capture {page_id} {page_name}", flush=True)
            page_ws: WebSocket | None = None
            page_target: dict[str, Any] | None = None
            try:
                page_target = create_target(href)
                page_ws = WebSocket(page_target["webSocketDebuggerUrl"])
                page_ws.call("Runtime.enable", {}, 1)
                page_ws.call("Page.enable", {}, 2)
                time.sleep(PER_PAGE_WAIT)
                data = evaluate(page_ws, COLLECT_EXPRESSION, 3)
                data["pageId"] = page_id
                data["pageName"] = page_name
                data["route"] = f"/site/user/amis/amis-engine/{page_id}"
                data["capturedAt"] = time.strftime("%Y-%m-%d %H:%M:%S")
                screenshot = page_ws.call(
                    "Page.captureScreenshot",
                    {"format": "png", "captureBeyondViewport": False},
                    4,
                )
                safe_name = page_name.replace("/", "-").replace("\\", "-")
                (CAPTURE_DIR / f"{page_id}-{safe_name}.png").write_bytes(
                    base64.b64decode(screenshot["data"])
                )
                result[str(page_id)] = data
            except Exception as error:
                result[str(page_id)] = {
                    "pageId": page_id,
                    "pageName": page_name,
                    "ok": False,
                    "error": str(error),
                }
            finally:
                if page_ws:
                    page_ws.close()
                if page_target:
                    close_target(page_target["id"])
            OUTPUT.write_text(
                json.dumps(result, ensure_ascii=False, indent=2) + "\n",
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


if __name__ == "__main__":
    capture()
