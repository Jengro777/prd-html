import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

const CHROME =
    "/home/Jengro/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const ROOT = new URL("../", import.meta.url).pathname;
const PORT = 9338;
const PROFILE = `/tmp/kim-prototype-verify-${process.pid}`;

async function waitForJson(url, attempts = 60) {
    for (let index = 0; index < attempts; index += 1) {
        try {
            const response = await fetch(url);
            if (response.ok) return response.json();
        } catch {
            // Chrome is still starting.
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
    constructor(url) {
        this.id = 1;
        this.pending = new Map();
        this.listeners = new Map();
        this.socket = new WebSocket(url);
    }

    async connect() {
        await new Promise((resolve, reject) => {
            this.socket.addEventListener("open", resolve, { once: true });
            this.socket.addEventListener("error", reject, { once: true });
        });
        this.socket.addEventListener("message", (event) => {
            const message = JSON.parse(event.data);
            if (message.id) {
                const pending = this.pending.get(message.id);
                if (!pending) return;
                this.pending.delete(message.id);
                if (message.error) pending.reject(new Error(message.error.message));
                else pending.resolve(message.result);
                return;
            }
            for (const listener of this.listeners.get(message.method) ?? []) {
                listener(message.params);
            }
        });
    }

    send(method, params = {}) {
        const id = this.id;
        this.id += 1;
        return new Promise((resolve, reject) => {
            this.pending.set(id, { resolve, reject });
            this.socket.send(JSON.stringify({ id, method, params }));
        });
    }

    on(method, listener) {
        const listeners = this.listeners.get(method) ?? [];
        listeners.push(listener);
        this.listeners.set(method, listeners);
    }
}

const chrome = spawn(
    CHROME,
    [
        "--headless=new",
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--disable-crash-reporter",
        "--disable-breakpad",
        "--disable-gpu",
        `--user-data-dir=${PROFILE}`,
        `--remote-debugging-port=${PORT}`,
        "about:blank",
    ],
    { stdio: ["ignore", "ignore", "ignore"] },
);

let client;
try {
    await waitForJson(`http://127.0.0.1:${PORT}/json/version`);
    const pages = await waitForJson(`http://127.0.0.1:${PORT}/json/list`);
    client = new CdpClient(pages.find((item) => item.type === "page").webSocketDebuggerUrl);
    await client.connect();
    await Promise.all([
        client.send("Page.enable"),
        client.send("Runtime.enable"),
    ]);
    await client.send("Emulation.setDeviceMetricsOverride", {
        width: 414,
        height: 896,
        deviceScaleFactor: 1,
        mobile: true,
    });

    const errors = [];
    client.on("Runtime.exceptionThrown", (event) => {
        errors.push(event.exceptionDetails.text);
    });

    const files = readdirSync(ROOT)
        .filter((file) => file.endsWith(".html"))
        .sort();
    const checked = [];

    for (const file of files) {
        await client.send("Page.navigate", {
            url: pathToFileURL(`${ROOT}${file}`).href,
        });
        for (let attempt = 0; attempt < 40; attempt += 1) {
            const ready = await client.send("Runtime.evaluate", {
                expression: "document.readyState",
                returnByValue: true,
            });
            if (ready.result.value === "complete") break;
            await new Promise((resolve) => setTimeout(resolve, 50));
        }
        const result = await client.send("Runtime.evaluate", {
            expression: `({
                file: ${JSON.stringify(file)},
                title: document.title,
                textLength: document.body.innerText.length,
                width: document.documentElement.scrollWidth,
                hasBottomNav: Boolean(document.querySelector(".bottom-nav")),
                hasSidebar: Boolean(document.querySelector(".sidebar"))
            })`,
            returnByValue: true,
        });
        checked.push(result.result.value);
    }

    await client.send("Page.navigate", {
        url: pathToFileURL(`${ROOT}inbound-receive-scan.html`).href,
    });
    await new Promise((resolve) => setTimeout(resolve, 100));
    const scanTest = await client.send("Runtime.evaluate", {
        expression: `(async () => {
            const form = document.getElementById("scanForm");
            form.querySelector("input").value = "TEST-SCAN-20261130";
            form.requestSubmit();
            await new Promise(resolve => setTimeout(resolve, 50));
            return {
                rows: document.querySelectorAll("#scanRows tr").length,
                toast: document.getElementById("toast").textContent
            };
        })()`,
        awaitPromise: true,
        returnByValue: true,
    });

    await client.send("Page.navigate", {
        url: pathToFileURL(`${ROOT}inbound-receive-list.html`).href,
    });
    await new Promise((resolve) => setTimeout(resolve, 100));
    const filterTest = await client.send("Runtime.evaluate", {
        expression: `(() => {
            const search = document.getElementById("listSearch");
            search.value = "CG20260917002";
            search.dispatchEvent(new Event("input", { bubbles: true }));
            return {
                visible: [...document.querySelectorAll(".list-card")].filter(card => !card.classList.contains("is-hidden")).length
            };
        })()`,
        returnByValue: true,
    });

    const invalid = checked.filter(
        (page) =>
            page.textLength < 20 ||
            page.width > 414 ||
            !page.hasBottomNav ||
            !page.hasSidebar,
    );
    console.log(
        JSON.stringify(
            {
                pages: checked.length,
                runtimeErrors: errors,
                layoutErrors: invalid,
                scanTest: scanTest.result.value,
                filterTest: filterTest.result.value,
            },
            null,
            2,
        ),
    );
    if (errors.length || invalid.length) process.exitCode = 1;
} finally {
    client?.socket.close();
    chrome.kill("SIGTERM");
}
