#!/usr/bin/env python3
"""Small Chrome DevTools Protocol client used for read-only WMS inspection."""

from __future__ import annotations

import base64
import hashlib
import json
import os
import socket
import struct
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from typing import Any


CHROME = os.environ.get(
    "CDP_CHROME",
    "/opt/apps/org.deepin.browser/files/share/browser/browser",
)
PROFILE = os.environ.get("CDP_PROFILE", "/tmp/wms-profile")
PORT = int(os.environ.get("CDP_PORT", "9333"))


class WebSocket:
    def __init__(self, url: str):
        if not url.startswith("ws://"):
            raise ValueError(f"Unsupported WebSocket URL: {url}")
        rest = url[5:]
        authority, path = rest.split("/", 1)
        host, port = authority.rsplit(":", 1)
        self.sock = socket.create_connection((host, int(port)), timeout=20)
        key = base64.b64encode(os.urandom(16)).decode()
        request = (
            f"GET /{path} HTTP/1.1\r\n"
            f"Host: {authority}\r\n"
            "Upgrade: websocket\r\n"
            "Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            "Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(request.encode())
        response = b""
        while b"\r\n\r\n" not in response:
            response += self.sock.recv(4096)
        if b" 101 " not in response.split(b"\r\n", 1)[0]:
            raise RuntimeError(response.decode(errors="replace"))
        expected = base64.b64encode(
            hashlib.sha1(
                (key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode()
            ).digest()
        )
        if expected.lower() not in response.lower():
            raise RuntimeError("WebSocket handshake validation failed")

    def _send_frame(self, payload: bytes, opcode: int = 1) -> None:
        first = 0x80 | opcode
        size = len(payload)
        if size < 126:
            header = bytes([first, 0x80 | size])
        elif size < 65536:
            header = bytes([first, 0x80 | 126]) + struct.pack("!H", size)
        else:
            header = bytes([first, 0x80 | 127]) + struct.pack("!Q", size)
        mask = os.urandom(4)
        masked = bytes(value ^ mask[index % 4] for index, value in enumerate(payload))
        self.sock.sendall(header + mask + masked)

    def _receive_exact(self, size: int) -> bytes:
        chunks = []
        remaining = size
        while remaining:
            chunk = self.sock.recv(remaining)
            if not chunk:
                raise EOFError("WebSocket closed")
            chunks.append(chunk)
            remaining -= len(chunk)
        return b"".join(chunks)

    def receive(self) -> str:
        chunks = []
        while True:
            first, second = self._receive_exact(2)
            opcode = first & 0x0F
            size = second & 0x7F
            if size == 126:
                size = struct.unpack("!H", self._receive_exact(2))[0]
            elif size == 127:
                size = struct.unpack("!Q", self._receive_exact(8))[0]
            if second & 0x80:
                mask = self._receive_exact(4)
            else:
                mask = None
            payload = self._receive_exact(size)
            if mask:
                payload = bytes(
                    value ^ mask[index % 4] for index, value in enumerate(payload)
                )
            if opcode == 0x9:
                self._send_frame(payload, 0xA)
                continue
            if opcode == 0x8:
                raise EOFError("WebSocket closed")
            chunks.append(payload)
            if first & 0x80:
                return b"".join(chunks).decode()

    def call(
        self, method: str, params: dict[str, Any] | None = None, request_id: int = 1
    ) -> dict[str, Any]:
        self._send_frame(
            json.dumps(
                {"id": request_id, "method": method, "params": params or {}}
            ).encode()
        )
        while True:
            message = json.loads(self.receive())
            if message.get("id") == request_id:
                if "error" in message:
                    raise RuntimeError(message["error"])
                return message.get("result", {})

    def close(self) -> None:
        try:
            try:
                self._send_frame(b"", 0x8)
            except (BrokenPipeError, ConnectionResetError, OSError):
                pass
        finally:
            self.sock.close()


def wait_for_browser() -> dict[str, Any]:
    deadline = time.time() + 20
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(
                f"http://127.0.0.1:{PORT}/json", timeout=1
            ) as response:
                targets = json.load(response)
            page = next(
                (target for target in targets if target.get("type") == "page"),
                None,
            )
            if page:
                return page
        except Exception:
            pass
        time.sleep(0.25)
    raise TimeoutError("Chrome DevTools endpoint did not become ready")


def evaluate(ws: WebSocket, expression: str, request_id: int) -> Any:
    result = ws.call(
        "Runtime.evaluate",
        {
            "expression": expression,
            "awaitPromise": True,
            "returnByValue": True,
            "userGesture": False,
        },
        request_id,
    )
    exception = result.get("exceptionDetails")
    if exception:
        raise RuntimeError(exception)
    return result.get("result", {}).get("value")


def inspect() -> None:
    url = sys.argv[1] if len(sys.argv) > 1 else "http://dev.wms.kim/chart/home"
    expression = sys.argv[2] if len(sys.argv) > 2 else "document.title"
    args = [
        CHROME,
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        "--disable-dev-shm-usage",
        "--force-device-scale-factor=1",
        f"--remote-debugging-port={PORT}",
        f"--user-data-dir={PROFILE}",
    ]
    if os.environ.get("CDP_WINDOW_SIZE"):
        args.append(f"--window-size={os.environ['CDP_WINDOW_SIZE']}")
    if os.environ.get("CDP_INSECURE_DEV") == "1":
        args.extend(
            [
                "--ignore-certificate-errors",
                "--disable-features="
                "HttpsFirstModeV2,HttpsFirstBalancedModeAutoEnable,HttpsUpgrades",
            ]
        )
    args.append(url)
    browser = subprocess.Popen(
        args,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    ws = None
    try:
        target = wait_for_browser()
        ws = WebSocket(target["webSocketDebuggerUrl"])
        ws.call("Runtime.enable", {}, 1)
        # Give the SPA time to resolve user information and dynamic routes.
        time.sleep(float(os.environ.get("CDP_WAIT", "8")))
        if os.environ.get("CDP_WIDTH") and os.environ.get("CDP_HEIGHT"):
            ws.call(
                "Emulation.setDeviceMetricsOverride",
                {
                    "width": int(os.environ["CDP_WIDTH"]),
                    "height": int(os.environ["CDP_HEIGHT"]),
                    "deviceScaleFactor": 1,
                    "mobile": True,
                },
                3,
            )
            time.sleep(0.5)
        if os.environ.get("CDP_SCREENSHOT"):
            screenshot = ws.call(
                "Page.captureScreenshot",
                {"format": "png", "captureBeyondViewport": False},
                4,
            )
            Path(os.environ["CDP_SCREENSHOT"]).write_bytes(
                base64.b64decode(screenshot["data"])
            )
        value = evaluate(ws, expression, 2)
        if os.environ.get("CDP_SCREENSHOT_AFTER"):
            screenshot = ws.call(
                "Page.captureScreenshot",
                {"format": "png", "captureBeyondViewport": False},
                5,
            )
            Path(os.environ["CDP_SCREENSHOT_AFTER"]).write_bytes(
                base64.b64decode(screenshot["data"])
            )
        print(json.dumps(value, ensure_ascii=False, indent=2))
    finally:
        if ws:
            ws.close()
        browser.terminate()
        try:
            browser.wait(timeout=5)
        except subprocess.TimeoutExpired:
            browser.kill()


if __name__ == "__main__":
    inspect()
