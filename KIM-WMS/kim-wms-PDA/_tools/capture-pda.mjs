import { spawn } from "node:child_process";
import {
    existsSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME =
    "/home/Jengro/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const STORAGE =
    "/home/Jengro/.config/browser/Default/Local Storage/leveldb";
const BASE_URL = "http://dev.wms.kim/pdaWms/";
const OUTPUT = "/tmp/kim-pda-capture";
const PROFILE =
    process.env.KIM_PROFILE || join(tmpdir(), `kim-pda-cdp-${process.pid}`);
const PORT = 9337;

mkdirSync(OUTPUT, { recursive: true });
if (!process.env.KIM_PROFILE) {
    rmSync(PROFILE, { recursive: true, force: true });
}

function findToken() {
    const tokenPattern =
        /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g;
    const tokens = new Set();

    for (const file of readdirSync(STORAGE)) {
        if (!existsSync(join(STORAGE, file))) continue;
        const source = readFileSync(join(STORAGE, file)).toString("latin1");
        for (const match of source.matchAll(tokenPattern)) {
            tokens.add(match[0]);
        }
    }

    for (const token of tokens) {
        try {
            const payload = JSON.parse(
                Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
            );
            if (payload.loginId === "app_consignor:31") return token;
        } catch {
            // Ignore malformed or non-JWT storage values.
        }
    }

    throw new Error("Could not locate the logged-in WMS token.");
}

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
        this.nextId = 1;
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
        const id = this.nextId;
        this.nextId += 1;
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

    waitFor(method, timeout = 15000) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error(`Timeout: ${method}`)), timeout);
            const listener = (params) => {
                clearTimeout(timer);
                const listeners = this.listeners.get(method) ?? [];
                this.listeners.set(
                    method,
                    listeners.filter((item) => item !== listener),
                );
                resolve(params);
            };
            this.on(method, listener);
        });
    }

    close() {
        this.socket.close();
    }
}

function evaluate(client, expression) {
    return client.send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
        userGesture: true,
    });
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
        "--ignore-certificate-errors",
        "--lang=zh-CN",
        "--disable-features=HttpsFirstModeV2,HttpsFirstBalancedModeAutoEnable,HttpsUpgrades",
        `--user-data-dir=${PROFILE}`,
        `--remote-debugging-port=${PORT}`,
        "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
);

let chromeErrors = "";
chrome.stderr.on("data", (chunk) => {
    chromeErrors += chunk.toString();
});

let client;
try {
    await waitForJson(`http://127.0.0.1:${PORT}/json/version`);
    const pages = await waitForJson(`http://127.0.0.1:${PORT}/json/list`);
    const page = pages.find((item) => item.type === "page");
    if (!page) throw new Error("No Chrome page target found.");

    client = new CdpClient(page.webSocketDebuggerUrl);
    await client.connect();
    await Promise.all([
        client.send("Page.enable"),
        client.send("Runtime.enable"),
        client.send("Network.enable"),
        client.send("DOM.enable"),
    ]);
    await client.send("Emulation.setDeviceMetricsOverride", {
        width: 414,
        height: 896,
        deviceScaleFactor: 1,
        mobile: true,
        screenWidth: 414,
        screenHeight: 896,
    });
    await client.send("Emulation.setTouchEmulationEnabled", {
        enabled: true,
        maxTouchPoints: 5,
    });

    await client.send("Page.navigate", { url: BASE_URL });
    await client.waitFor("Page.loadEventFired").catch(() => {});

    let token;
    try {
        token = findToken();
    } catch {
        token = null;
    }
    const seed = await evaluate(
        client,
        `(() => {
            ${token ? `localStorage.setItem("site_token", ${JSON.stringify(token)});` : ""}
            return {
                href: location.href,
                tokenSeeded: ${Boolean(token)},
                keys: Object.keys(localStorage)
            };
        })()`,
    );
    console.log(JSON.stringify(seed.result.value, null, 2));

    await client.send("Page.reload", { ignoreCache: true });
    await client.waitFor("Page.loadEventFired").catch(() => {});
    await new Promise((resolve) => setTimeout(resolve, 4000));

    const snapshot = await evaluate(
        client,
        `(() => ({
            href: location.href,
            title: document.title,
            text: document.body.innerText,
            links: [...document.querySelectorAll("a")].map(a => ({
                text: a.innerText.trim(),
                href: a.getAttribute("href")
            })),
            buttons: [...document.querySelectorAll("button")].map(button => button.innerText.trim()),
            htmlLength: document.documentElement.outerHTML.length
        }))()`,
    );
    writeFileSync(
        join(OUTPUT, "home.json"),
        JSON.stringify(snapshot.result.value, null, 2),
    );
    console.log(snapshot.result.value);

    const screenshot = await client.send("Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: false,
    });
    writeFileSync(join(OUTPUT, "home.png"), Buffer.from(screenshot.data, "base64"));

    if (process.env.KIM_CAPTURE_ALL === "1") {
        const routes = [
            "/pages/outbound/index",
            "/pages/inventory/index",
            "/pages/statisticians/index",
            "/pages/index/my",
            "/inbound/in-order-receive-list",
            "/inbound/in-order-receive-scan",
            "/inbound/in-order-shelve-list",
            "/inbound/in-order-shelve-scan",
            "/inbound/in-order-flash-scan",
            "/inbound/in-pai-scan",
            "/inbound/enter-stacking-scan",
            "/inbound/no-bill-scan",
            "/inbound/in-order-case-scan",
            "/outbound/out-order-picking-list",
            "/outbound/order-matching",
            "/outbound/out-order-package-list",
            "/outbound/out-order-package-scan",
            "/outbound/out-scan-case-pack",
            "/outbound/out-order-plate-scan",
            "/outbound/out-order-flash-scan",
            "/outbound/out-scan-batch",
            "/outbound/out-return-scan",
            "/outbound/out-order-picking-scan",
            "/outbound/order-send-scan",
            "/inventory/inventory-transfer-scan",
            "/inventory/holder-transfer-list",
            "/inventory/holder-transfer-scan",
            "/inventory/storage-adjust-scan",
            "/inventory/storage-check-list",
            "/inventory/storage-check-scan",
            "/inventory/inventory-list",
            "/inventory/product-list",
            "/inventory/inventory-holder-list",
            "/inventory/stat/lower-list",
            "/inventory/stat/early-list",
            "/inventory/stat/warning-list",
            "/inventory/inventory-history-list",
            "/pages/user/edit",
            "/pages/user/changePassword",
        ];
        const manifest = [];

        for (const route of routes) {
            await evaluate(
                client,
                `(() => {
                    location.hash = ${JSON.stringify(`#${route}`)};
                    return location.href;
                })()`,
            );
            await new Promise((resolve) => setTimeout(resolve, 1800));
            await evaluate(client, "window.scrollTo(0, 0)");
            const routeData = await evaluate(
                client,
                `(() => ({
                    href: location.href,
                    title: document.title,
                    heading: document.querySelector("uni-page-head .uni-page-head__title")?.innerText
                        || document.querySelector(".uni-page-head__title")?.innerText
                        || "",
                    text: document.body.innerText,
                    inputs: [...document.querySelectorAll("input, textarea")].map(input => ({
                        type: input.type,
                        placeholder: input.placeholder,
                        value: input.value
                    })),
                    buttons: [...document.querySelectorAll(".uni-button, button")].map(button => button.innerText.trim())
                }))()`,
            );
            const name = route.replace(/^\//, "").replaceAll("/", "-");
            const routeScreenshot = await client.send("Page.captureScreenshot", {
                format: "png",
                captureBeyondViewport: false,
            });
            writeFileSync(
                join(OUTPUT, `${name}.png`),
                Buffer.from(routeScreenshot.data, "base64"),
            );
            manifest.push({ route, ...routeData.result.value });
            console.log(`${route}\t${routeData.result.value.heading || routeData.result.value.title}`);
        }

        writeFileSync(
            join(OUTPUT, "routes.json"),
            JSON.stringify(manifest, null, 2),
        );
    }
} catch (error) {
    console.error(error);
    console.error(chromeErrors);
    process.exitCode = 1;
} finally {
    client?.close();
    chrome.kill("SIGTERM");
}
