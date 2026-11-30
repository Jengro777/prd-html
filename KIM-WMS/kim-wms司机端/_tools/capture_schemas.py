#!/usr/bin/env python3
"""Read the AMIS page schemas used by the WMS driver site."""

from __future__ import annotations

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

PORT = int(os.environ.get("CDP_PORT", "9449"))
os.environ["CDP_PORT"] = str(PORT)

from cdp_inspect import WebSocket, wait_for_browser  # noqa: E402


CHROME = os.environ.get(
    "CDP_CHROME",
    "/home/Jengro/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
)
PROFILE = os.environ.get("CDP_PROFILE", "/tmp/wms-profile-clone")
BASE_URL = "http://dev.wms.kim"
OUTPUT = Path(__file__).with_name("page-schemas.json")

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


def request_json(url: str, method: str = "GET") -> dict[str, Any]:
    request = urllib.request.Request(url, method=method)
    with urllib.request.urlopen(request, timeout=10) as response:
        return json.load(response)


def create_blank_target() -> dict[str, Any]:
    return request_json(f"http://127.0.0.1:{PORT}/json/new?about:blank", "PUT")


def close_target(target_id: str) -> None:
    try:
        request_json(f"http://127.0.0.1:{PORT}/json/close/{target_id}")
    except Exception:
        pass


def capture_page(page_id: int) -> dict[str, Any]:
    target = create_blank_target()
    ws: WebSocket | None = None
    try:
        ws = WebSocket(target["webSocketDebuggerUrl"])
        ws.call("Network.enable", {}, 1)
        ws.call("Page.enable", {}, 2)
        ws.call(
            "Page.navigate",
            {"url": f"{BASE_URL}/site/user/amis/amis-engine/{page_id}"},
            3,
        )

        api_request_id = ""
        request_headers: dict[str, Any] = {}
        response_status = 0
        deadline = time.time() + 20
        while time.time() < deadline:
            message = json.loads(ws.receive())
            method = message.get("method", "")
            params = message.get("params", {})
            if method == "Network.requestWillBeSent":
                request = params.get("request", {})
                if f"/selectByCode/{page_id}" in request.get("url", ""):
                    api_request_id = params.get("requestId", "")
                    request_headers = request.get("headers", {})
            elif method == "Network.responseReceived":
                response = params.get("response", {})
                if params.get("requestId") == api_request_id:
                    response_status = int(response.get("status") or 0)
            elif method == "Network.loadingFinished" and api_request_id:
                if params.get("requestId") == api_request_id:
                    break

        if not api_request_id:
            raise RuntimeError("AMIS schema request was not observed")

        body_result = ws.call(
            "Network.getResponseBody", {"requestId": api_request_id}, 4
        )
        body = body_result.get("body", "")
        if body_result.get("base64Encoded"):
            import base64

            body = base64.b64decode(body).decode("utf-8")
        payload = json.loads(body)
        data = payload.get("data") or {}
        schema_text = data.get("pageschema") or "{}"
        return {
            "pageId": page_id,
            "status": response_status,
            "code": payload.get("code"),
            "result": payload.get("result"),
            "formId": data.get("pageId") or data.get("id"),
            "pageScript": data.get("pageScript") or "",
            "schema": json.loads(schema_text),
            "requestHeaders": {
                key: value
                for key, value in request_headers.items()
                if key.lower() not in {"authorization", "cookie"}
            },
        }
    finally:
        if ws:
            ws.close()
        close_target(target["id"])


def main() -> None:
    browser = subprocess.Popen(
        [
            CHROME,
            "--headless=new",
            "--no-sandbox",
            "--disable-gpu",
            "--disable-dev-shm-usage",
            "--ignore-certificate-errors",
            "--disable-features="
            "HttpsFirstModeV2,HttpsFirstBalancedModeAutoEnable,HttpsUpgrades",
            "--window-size=1440,1000",
            f"--remote-debugging-port={PORT}",
            f"--user-data-dir={PROFILE}",
            f"{BASE_URL}/site/user/amis/amis-engine/46",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    result: dict[str, Any] = {}
    try:
        wait_for_browser()
        time.sleep(8)
        for page_id, page_name in PAGES:
            print(f"schema {page_id} {page_name}", flush=True)
            try:
                data = capture_page(page_id)
                data["pageName"] = page_name
                result[str(page_id)] = data
            except Exception as error:
                result[str(page_id)] = {
                    "pageId": page_id,
                    "pageName": page_name,
                    "error": str(error),
                }
            OUTPUT.write_text(
                json.dumps(result, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )
    finally:
        browser.terminate()
        try:
            browser.wait(timeout=5)
        except subprocess.TimeoutExpired:
            browser.kill()


if __name__ == "__main__":
    main()
