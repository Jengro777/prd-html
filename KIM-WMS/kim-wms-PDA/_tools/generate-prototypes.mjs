import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUTPUT = new URL("../", import.meta.url).pathname;

const navGroups = [
    {
        title: "入库作业",
        items: [
            ["index.html", "入库首页", "入"],
            ["inbound-receive-list.html", "收货任务", "收"],
            ["inbound-receive-scan.html", "收货扫描", "扫"],
            ["inbound-shelve-list.html", "上架任务", "架"],
            ["inbound-shelve-scan.html", "上架扫描", "上"],
            ["inbound-flash.html", "一键闪入", "闪"],
            ["inbound-pai.html", "扫拍入库", "拍"],
            ["inbound-stacking.html", "收货区码盘", "码"],
            ["inbound-no-bill.html", "无单入库", "无"],
            ["inbound-case.html", "装箱入库", "箱"],
        ],
    },
    {
        title: "出库作业",
        items: [
            ["outbound-home.html", "出库首页", "出"],
            ["outbound-picking-list.html", "拣货任务", "拣"],
            ["outbound-matching.html", "常规配货", "配"],
            ["outbound-package-list.html", "出库任务", "单"],
            ["outbound-package-scan.html", "打包校验", "验"],
            ["outbound-case-pack.html", "扫描装箱", "装"],
            ["outbound-plate-scan.html", "扫拍打包", "拍"],
            ["outbound-flash.html", "一键闪出", "闪"],
            ["outbound-batch-pack.html", "波次打包", "波"],
            ["outbound-return-scan.html", "销售退货", "退"],
            ["outbound-picking-scan.html", "拣货下架", "下"],
            ["outbound-send-check.html", "发货校验", "发"],
        ],
    },
    {
        title: "库存管理",
        items: [
            ["inventory-home.html", "库存首页", "库"],
            ["inventory-transfer.html", "货位转移", "移"],
            ["inventory-holder-task.html", "占位转移任务", "占"],
            ["inventory-holder-scan.html", "占位转移扫描", "转"],
            ["inventory-adjust.html", "库存调整", "调"],
            ["inventory-check-list.html", "盘点任务", "盘"],
            ["inventory-check-scan.html", "盘点扫描", "点"],
            ["inventory-query.html", "库存查询", "查"],
            ["inventory-product.html", "商品信息", "品"],
            ["inventory-holder-query.html", "占位查询", "位"],
            ["inventory-warning.html", "库存预警", "警"],
            ["inventory-expiry.html", "保质期预警", "期"],
            ["inventory-age.html", "库龄预警", "龄"],
            ["inventory-history.html", "库存监测", "测"],
        ],
    },
    {
        title: "账户与统计",
        items: [
            ["statistics.html", "统计分析", "统"],
            ["user-center.html", "用户中心", "我"],
            ["user-profile.html", "用户档案", "档"],
            ["change-password.html", "修改密码", "密"],
        ],
    },
];

const allNavItems = navGroups.flatMap((group) => group.items);

const baseCss = `
:root {
    --primary: #7225f0;
    --primary-dark: #5f12df;
    --primary-soft: #f1eaff;
    --primary-line: #d9c7fb;
    --success: #20b26b;
    --warning: #f3a20b;
    --danger: #f02d45;
    --info: #2f70f5;
    --canvas: #eef0f4;
    --panel: #ffffff;
    --surface: #f7f8fb;
    --line: #e8eaf0;
    --text: #1d2533;
    --muted: #858d9c;
    --light: #b3b9c5;
    --radius: 12px;
    --shadow: 0 8px 28px rgba(28, 21, 58, 0.1);
}

* { box-sizing: border-box; }
[hidden] { display: none !important; }

html, body { min-height: 100%; }

body {
    margin: 0;
    overflow-x: hidden;
    background: var(--canvas);
    color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
        "Microsoft YaHei", sans-serif;
    font-size: 14px;
    letter-spacing: 0;
}

button, input, textarea, select { font: inherit; }
button { cursor: pointer; }
a { color: inherit; }

.sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    z-index: 60;
    display: flex;
    width: 216px;
    flex-direction: column;
    overflow: hidden;
    border-right: 1px solid var(--line);
    background: #fff;
}

.sidebar__switch {
    width: calc(100% - 24px);
    height: 34px;
    margin: 12px 12px 0;
    padding: 0 30px 0 10px;
    border: 1px solid var(--line);
    border-radius: 8px;
    outline: 0;
    background:
        #fff
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Cpath d='M2 4l3 3 3-3' fill='none' stroke='%23858d9c' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")
        no-repeat right 10px center;
    appearance: none;
    color: #555e6d;
    font-size: 13px;
}

.sidebar__head {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 16px 16px;
    border-bottom: 1px solid #f1f2f5;
}

.sidebar__logo {
    display: grid;
    width: 34px;
    height: 34px;
    place-items: center;
    border-radius: 10px;
    background: linear-gradient(140deg, #7b2cf2, #9d5cff);
    color: #fff;
    font-size: 15px;
    font-weight: 800;
    box-shadow: 0 5px 12px rgba(114, 37, 240, 0.24);
}

.sidebar__title { display: grid; gap: 2px; }
.sidebar__title strong { font-size: 15px; }
.sidebar__title span { color: var(--muted); font-size: 11px; }

.sidebar__nav {
    flex: 1;
    overflow-y: auto;
    padding: 6px 0 24px;
    scrollbar-width: thin;
}

.sidebar__group {
    padding: 12px 12px 4px;
    color: #a0a6b2;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
}

.sidebar__item {
    display: flex;
    align-items: center;
    gap: 9px;
    margin: 2px 8px;
    padding: 8px 9px;
    border-radius: 8px;
    color: #5b6472;
    font-size: 13px;
    text-decoration: none;
}

.sidebar__item-icon {
    display: grid;
    width: 24px;
    height: 24px;
    flex: 0 0 24px;
    place-items: center;
    border-radius: 7px;
    background: #f4f4f8;
    color: #858b98;
    font-size: 11px;
    font-weight: 700;
}

.sidebar__item:hover { background: #f7f5fc; color: var(--primary); }
.sidebar__item--active {
    background: var(--primary-soft);
    color: var(--primary-dark);
    font-weight: 650;
}
.sidebar__item--active .sidebar__item-icon {
    background: var(--primary);
    color: #fff;
}

.h5-container {
    width: 414px;
    min-height: 100vh;
    margin: 0 auto;
    overflow: hidden;
    background: #f5f6f9;
    box-shadow: 0 0 0 1px rgba(20, 25, 34, 0.04), 0 12px 50px rgba(28, 21, 58, 0.08);
}

.app-header {
    position: sticky;
    top: 0;
    z-index: 40;
    display: flex;
    height: 50px;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    background: #6816e3;
    color: #fff;
}

.app-header__icon,
.app-header__menu {
    display: grid;
    width: 32px;
    height: 32px;
    flex: 0 0 32px;
    place-items: center;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: inherit;
    font-size: 19px;
}

.app-header__icon:active,
.app-header__menu:active { background: rgba(255, 255, 255, 0.14); }
.app-header__menu { display: none; font-size: 21px; }
.app-header__title {
    flex: 1;
    overflow: hidden;
    font-size: 16px;
    font-weight: 650;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.app-header__spacer { width: 32px; height: 32px; flex: 0 0 32px; }

.h5-page {
    min-height: calc(100vh - 50px);
    padding: 12px 12px 88px;
}

.home-hero {
    margin: -12px -12px 0;
    padding: 16px 12px 18px;
    background:
        radial-gradient(circle at 20% 0, rgba(255,255,255,0.13), transparent 30%),
        linear-gradient(155deg, #781bf0 0%, #912ff2 56%, #7422e8 100%);
    color: #fff;
}

.module-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 15px 8px;
}

.module {
    display: grid;
    justify-items: center;
    gap: 7px;
    color: #fff;
    font-size: 12px;
    text-align: center;
    text-decoration: none;
}

.module__icon {
    display: grid;
    width: 50px;
    height: 50px;
    place-items: center;
    border: 1px solid rgba(255, 192, 70, 0.6);
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.96);
    color: var(--primary);
    font-size: 24px;
    line-height: 1;
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.4);
}

.module--more .module__icon { color: #f09b0b; }
.module:hover .module__icon { transform: translateY(-2px); }

.metric-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 12px;
}

.metric {
    position: relative;
    overflow: hidden;
    min-height: 92px;
    padding: 12px;
    border-radius: 11px;
    color: #fff;
    background: linear-gradient(135deg, #4bc7b5, #6dd8d3);
}

.metric:nth-child(2) { background: linear-gradient(135deg, #ff9b17, #ffbd4a); }
.metric:nth-child(3) { background: linear-gradient(135deg, #7667f6, #9288ff); }
.metric:nth-child(4) { background: linear-gradient(135deg, #3784f6, #58a6ff); }
.metric::after {
    position: absolute;
    right: -18px;
    bottom: -30px;
    width: 86px;
    height: 86px;
    border: 18px solid rgba(255, 255, 255, 0.11);
    border-radius: 50%;
    content: "";
}
.metric__label { position: relative; z-index: 1; font-size: 13px; opacity: 0.92; }
.metric__value {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: baseline;
    gap: 4px;
    margin-top: 4px;
    font-size: 27px;
    font-weight: 700;
    line-height: 1;
}
.metric__value small { font-size: 12px; font-weight: 500; opacity: .86; }
.metric__foot { position: relative; z-index: 1; margin-top: 9px; font-size: 10px; opacity: .8; }

.panel {
    margin-top: 10px;
    border-radius: 12px;
    background: #fff;
    box-shadow: 0 2px 8px rgba(21, 26, 38, 0.04);
}

.panel__head {
    display: flex;
    min-height: 45px;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 0 14px;
    border-bottom: 1px solid #f1f2f5;
}
.panel__title { color: #293141; font-size: 15px; font-weight: 650; }
.panel__more { color: var(--info); font-size: 13px; text-decoration: none; }
.panel__body { padding: 12px 14px; }

.task-list { padding: 0 14px; }
.task-card {
    position: relative;
    padding: 12px 0;
    border-bottom: 1px solid #f1f2f5;
}
.task-card:last-child { border-bottom: 0; }
.task-card__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.task-card__code { font-size: 14px; font-weight: 650; color: #343c4b; }
.task-card__meta { display: flex; flex-wrap: wrap; gap: 8px 12px; margin-top: 7px; color: #8c94a2; font-size: 12px; }
.task-card__qty { color: #596273; font-weight: 600; }
.task-card__actions { display: flex; gap: 6px; margin-top: 10px; }

.status { display: inline-flex; align-items: center; border-radius: 4px; padding: 2px 5px; font-size: 11px; line-height: 18px; }
.status--success { background: #eaf8f0; color: var(--success); }
.status--warning { background: #fff6e3; color: var(--warning); }
.status--danger { background: #fff0f2; color: var(--danger); }
.status--info { background: #eef4ff; color: var(--info); }
.status--default { background: #f2f3f6; color: #707887; }

.btn {
    display: inline-flex;
    min-height: 30px;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 0 12px;
    border: 1px solid #dfe2e8;
    border-radius: 6px;
    background: #fff;
    color: #5e6675;
    font-size: 12px;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
}
.btn--primary { border-color: #7a30ef; background: #7a30ef; color: #fff; }
.btn--blue { border-color: var(--info); background: var(--info); color: #fff; }
.btn--danger { border-color: var(--danger); background: var(--danger); color: #fff; }
.btn--success { border-color: var(--success); background: var(--success); color: #fff; }
.btn--soft { border-color: #d9cdf8; background: #f5f0ff; color: #6f24dd; }
.btn--sm { min-height: 26px; padding: 0 8px; font-size: 11px; }

.search-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: -12px -12px 10px;
    padding: 8px 12px;
    border-bottom: 1px solid #e9eaf0;
    background: #fff;
}
.search-bar__box {
    display: flex;
    min-width: 0;
    flex: 1;
    align-items: center;
    gap: 7px;
    height: 36px;
    padding: 0 10px;
    border: 1px solid #e7e9ef;
    border-radius: 7px;
    background: #f8f9fb;
}
.search-bar__box span { color: #adb3be; font-size: 15px; }
.search-bar input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: var(--text); font-size: 13px; }
.search-bar__btn { border: 0; background: transparent; color: #1f2937; font-size: 13px; font-weight: 600; }

.filter-chips {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 -12px 10px;
    padding: 0 12px 9px;
    overflow-x: auto;
    border-bottom: 1px solid #e9eaf0;
    background: #fff;
    scrollbar-width: none;
}
.filter-chips::-webkit-scrollbar { display: none; }
.filter-chip {
    display: inline-flex;
    height: 25px;
    align-items: center;
    gap: 4px;
    flex: 0 0 auto;
    padding: 0 9px;
    border: 0;
    border-radius: 5px;
    background: #f5f6f8;
    color: #687180;
    font-size: 12px;
}
.filter-chip--active { background: #efe8ff; color: #7126e8; }

.list-result { min-height: 300px; }
.list-card {
    margin-bottom: 9px;
    padding: 12px;
    border-radius: 9px;
    background: #fff;
    box-shadow: 0 1px 4px rgba(20, 27, 42, 0.05);
}
.list-card__head { display: flex; justify-content: space-between; gap: 10px; }
.list-card__title { color: #323a49; font-size: 14px; font-weight: 650; }
.list-card__tags { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 4px; }
.list-card__body { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 10px; margin-top: 10px; color: #828a98; font-size: 12px; }
.list-card__body strong { color: #4d5666; font-weight: 500; }
.list-card__actions { display: flex; justify-content: flex-end; gap: 6px; margin-top: 10px; padding-top: 9px; border-top: 1px solid #f2f3f6; }
.list-card.is-hidden { display: none; }

.scan-page { margin: -12px -12px 0; }
.scan-form { background: #fff; }
.scan-row {
    display: grid;
    grid-template-columns: 77px 1fr 24px;
    min-height: 52px;
    align-items: center;
    gap: 8px;
    padding: 7px 12px;
    border-bottom: 1px solid #eff0f4;
}
.scan-row label { color: #444d5c; font-size: 13px; }
.scan-row input {
    width: 100%;
    min-width: 0;
    height: 34px;
    padding: 0 10px;
    border: 1px solid #e5e7ed;
    border-radius: 6px;
    outline: 0;
    background: #fff;
    color: #333b49;
    font-size: 13px;
}
.scan-row input:focus { border-color: #8a47f1; box-shadow: 0 0 0 2px rgba(114, 37, 240, 0.1); }
.scan-row__icon { color: #8e95a2; font-size: 16px; text-align: center; }
.scan-note { padding: 7px 12px; border-bottom: 1px solid #eff0f4; background: #faf9ff; color: #7d4bc8; font-size: 11px; }

.scan-summary {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    margin: 0;
    border-bottom: 8px solid #f5f6f9;
    background: #fff;
}
.scan-summary__item { padding: 11px 4px; text-align: center; }
.scan-summary__label { color: #9198a6; font-size: 11px; }
.scan-summary__value { margin-top: 2px; color: #313949; font-size: 18px; font-weight: 650; }

.scan-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 9px 12px;
    border-bottom: 1px solid #eef0f3;
    background: #fff;
}
.scan-toolbar__title { font-size: 13px; font-weight: 600; }
.scan-toolbar__actions { display: flex; gap: 6px; }

.scan-detail {
    padding: 10px 12px;
    background: #fff;
}
.scan-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.scan-table th { padding: 8px 4px; background: #f6f7fa; color: #747d8c; font-size: 10px; font-weight: 500; text-align: center; }
.scan-table td { padding: 9px 4px; border-bottom: 1px solid #f0f1f4; color: #4c5564; font-size: 11px; text-align: center; }
.scan-table td:first-child { overflow: hidden; text-align: left; text-overflow: ellipsis; white-space: nowrap; }
.scan-empty { display: grid; min-height: 210px; place-items: center; padding: 20px; text-align: center; }
.scan-empty__art { position: relative; width: 112px; height: 82px; margin: 0 auto 12px; color: #d8dbe2; }
.scan-empty__art::before,
.scan-empty__art::after {
    position: absolute;
    width: 42px;
    height: 42px;
    border-color: #d8dbe2;
    border-style: solid;
    content: "";
}
.scan-empty__art::before { left: 4px; top: 3px; border-width: 2px 0 0 2px; }
.scan-empty__art::after { right: 4px; bottom: 3px; border-width: 0 2px 2px 0; }
.scan-empty__lens { position: absolute; left: 49px; top: 22px; width: 20px; height: 20px; border: 3px solid #d8dbe2; border-radius: 50%; }
.scan-empty__lens::after { position: absolute; left: 14px; top: 15px; width: 19px; height: 3px; transform: rotate(42deg); border-radius: 3px; background: #d8dbe2; content: ""; }
.scan-empty__text { color: #a9afba; font-size: 12px; }

.bottom-actions {
    display: flex;
    gap: 8px;
    padding: 10px 12px;
    background: #fff;
}
.bottom-actions .btn { flex: 1; min-height: 35px; }
.progress-line { display: flex; align-items: center; gap: 8px; padding: 9px 12px; color: #6f7785; font-size: 11px; }
.progress-line__bar { flex: 1; height: 5px; overflow: hidden; border-radius: 99px; background: #eceef2; }
.progress-line__bar i { display: block; width: 0; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #7a30ef, #b05cff); transition: width .25s ease; }

.operation-hub {
    padding: 13px 12px 14px;
    background:
        radial-gradient(circle at 90% 12%, rgba(255,255,255,0.12), transparent 32%),
        linear-gradient(155deg, #6d18e7, #8e37ef);
    color: #fff;
}
.operation-hub__head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.operation-hub__title { font-size: 15px; font-weight: 650; }
.operation-hub__count { padding: 3px 7px; border-radius: 5px; background: rgba(255,255,255,.14); font-size: 10px; }

.section-title { display: flex; align-items: center; justify-content: space-between; margin: 12px 1px 8px; }
.section-title strong { font-size: 14px; }
.section-title a { color: var(--info); font-size: 12px; text-decoration: none; }

.stat-kpi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.stat-kpi { padding: 12px; border-radius: 9px; background: #fff; box-shadow: 0 1px 4px rgba(20,27,42,.04); }
.stat-kpi__label { color: #8b93a2; font-size: 12px; }
.stat-kpi__value { margin-top: 4px; color: #222b39; font-size: 23px; font-weight: 700; }
.chart-panel { margin-top: 9px; padding: 13px 12px; border-radius: 10px; background: #fff; }
.chart-panel__head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.chart-panel__title { font-size: 14px; font-weight: 650; }
.chart-panel__tag { color: var(--primary); font-size: 11px; }
.bar-chart { display: flex; height: 130px; align-items: flex-end; justify-content: space-between; gap: 7px; padding-top: 8px; border-top: 1px dashed #eceef2; }
.bar-chart span { flex: 1; min-width: 12px; border-radius: 4px 4px 0 0; background: linear-gradient(180deg, #9a50f7, #6d22e9); opacity: .9; }
.bar-chart span:nth-child(2n) { opacity: .55; }

.profile-card {
    margin: -12px -12px 10px;
    padding: 18px 14px 16px;
    background: linear-gradient(155deg, #731ce9, #8d3dec);
    color: #fff;
}
.profile-card__top { display: flex; align-items: center; justify-content: space-between; }
.profile-card__name { font-size: 17px; font-weight: 650; }
.profile-card__phone { margin-top: 4px; font-size: 12px; opacity: .86; }
.profile-card__company { margin-top: 13px; font-size: 12px; opacity: .9; }
.profile-card__badges { display: flex; gap: 6px; margin-top: 8px; }
.profile-card__badges span { padding: 2px 6px; border: 1px solid rgba(255,255,255,.35); border-radius: 4px; font-size: 10px; }

.settings-list { overflow: hidden; border-radius: 10px; background: #fff; }
.settings-item {
    display: flex;
    min-height: 48px;
    align-items: center;
    gap: 10px;
    padding: 0 13px;
    border-bottom: 1px solid #f1f2f5;
    text-decoration: none;
}
.settings-item:last-child { border-bottom: 0; }
.settings-item__icon { display: grid; width: 27px; height: 27px; place-items: center; border-radius: 7px; background: #f3effc; color: var(--primary); font-size: 12px; font-weight: 700; }
.settings-item__main { min-width: 0; flex: 1; }
.settings-item__title { display: block; color: #3b4452; font-size: 13px; }
.settings-item__desc { display: block; margin-top: 2px; overflow: hidden; color: #9ba1ad; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.settings-item__arrow { color: #b7bdc7; font-size: 18px; }

.mobile-logo { margin: 10px 0; }
.mobile-logo .sidebar__head { border: 0; border-radius: 10px; background: #fff; }

.form-card { margin-top: 2px; border-radius: 10px; background: #fff; }
.field-row { display: grid; grid-template-columns: 74px 1fr; min-height: 50px; align-items: center; gap: 8px; padding: 8px 12px; border-bottom: 1px solid #f0f1f4; }
.field-row label { color: #46505f; font-size: 13px; }
.field-row label span { margin-right: 3px; color: var(--danger); }
.field-row input, .field-row textarea {
    width: 100%;
    min-width: 0;
    padding: 8px 9px;
    border: 1px solid #e4e6ec;
    border-radius: 6px;
    outline: 0;
    background: #fff;
    color: #333b49;
}
.field-row textarea { min-height: 76px; resize: vertical; }
.field-row input:focus, .field-row textarea:focus { border-color: #8a47f1; box-shadow: 0 0 0 2px rgba(114,37,240,.1); }
.form-footer { padding: 12px; }
.form-footer .btn { width: 100%; min-height: 38px; }

.toast {
    position: fixed;
    left: 50%;
    bottom: 86px;
    z-index: 100;
    max-width: 320px;
    transform: translate(-50%, 12px);
    padding: 9px 14px;
    border-radius: 8px;
    background: rgba(24, 30, 42, 0.9);
    color: #fff;
    font-size: 12px;
    opacity: 0;
    pointer-events: none;
    transition: .2s ease;
}
.toast.is-show { transform: translate(-50%, 0); opacity: 1; }

.bottom-nav {
    position: fixed;
    bottom: 0;
    left: calc(50% - 207px);
    z-index: 50;
    display: grid;
    width: 414px;
    height: 62px;
    grid-template-columns: repeat(4, 1fr);
    border-top: 1px solid #e7e9ef;
    background: rgba(255,255,255,.98);
    backdrop-filter: blur(12px);
}
.bottom-nav__item { position: relative; display: grid; place-items: center; align-content: center; gap: 2px; color: #8e95a2; font-size: 10px; text-decoration: none; }
.bottom-nav__icon { font-size: 20px; line-height: 1; }
.bottom-nav__item--active { color: var(--primary); font-weight: 650; }
.bottom-nav__badge { position: absolute; left: calc(50% + 8px); top: 5px; min-width: 17px; height: 17px; padding: 0 4px; border-radius: 9px; background: var(--danger); color: #fff; font-size: 9px; line-height: 17px; text-align: center; }

@media (max-width: 680px) {
    .sidebar { display: none; }
    .app-header__menu { display: grid; }
    .h5-container { width: 100%; box-shadow: none; }
    .bottom-nav { left: 0; width: 100%; }
    .sidebar.is-open { display: flex; width: min(84vw, 280px); box-shadow: 12px 0 40px rgba(20,20,30,.18); }
}
`;

function sidebar(active) {
    const groups = navGroups
        .map(
            (group) => `
            <div class="sidebar__group">${group.title}</div>
            ${group.items
                .map(
                    ([href, label, icon]) => `
                <a class="sidebar__item ${href === active ? "sidebar__item--active" : ""}" href="${href}">
                    <span class="sidebar__item-icon">${icon}</span>
                    <span>${label}</span>
                </a>`,
                )
                .join("")}`,
        )
        .join("");

    return `
    <aside class="sidebar" id="sidebar">
        <select class="sidebar__switch sidebar__end-select" onchange="if(this.value)location.href=this.value">
            <option value="">PDA 端</option>
            <option value="../kim-wsm-平台端/index.html">WMS 平台端</option>
        </select>
        <div class="sidebar__head">
            <div class="sidebar__logo">W</div>
            <div class="sidebar__title"><strong>WMS PDA</strong><span>仓储作业终端</span></div>
        </div>
        <nav class="sidebar__nav">${groups}</nav>
    </aside>`;
}

function bottomNav(activeSection) {
    const items = [
        ["index.html", "入", "入库", "inbound"],
        ["outbound-home.html", "出", "出库", "outbound"],
        ["inventory-home.html", "库", "库存", "inventory"],
        ["user-center.html", "我", "我的", "my"],
    ];
    return `
    <nav class="bottom-nav">
        ${items
            .map(
                ([href, icon, label, key]) => `
            <a class="bottom-nav__item ${activeSection === key ? "bottom-nav__item--active" : ""}" href="${href}">
                ${key === "inbound" ? '<span class="bottom-nav__badge">99+</span>' : key === "outbound" ? '<span class="bottom-nav__badge">61</span>' : ""}
                <span class="bottom-nav__icon">${icon}</span><span>${label}</span>
            </a>`,
            )
            .join("")}
    </nav>`;
}

function shell(config, content) {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
    <title>${config.title} - WMS PDA</title>
    <style>${baseCss}${config.extraCss || ""}</style>
</head>
<body>
    ${sidebar(config.file)}
    <main class="h5-container">
        <header class="app-header">
            <button class="app-header__menu" type="button" onclick="document.getElementById('sidebar').classList.add('is-open')">☰</button>
            <button class="app-header__icon" type="button" onclick="history.length > 1 ? history.back() : location.href='index.html'">‹</button>
            <span class="app-header__icon" aria-hidden="true">◉</span>
            <div class="app-header__title">${config.headerTitle || config.title}</div>
            <span class="app-header__spacer"></span>
        </header>
        <div class="h5-page">${content}</div>
    </main>
    ${bottomNav(config.section)}
    <div class="toast" id="toast"></div>
    <script>
        window.showToast = (message) => {
            const toast = document.getElementById("toast");
            toast.textContent = message;
            toast.classList.add("is-show");
            clearTimeout(window.__toastTimer);
            window.__toastTimer = setTimeout(() => toast.classList.remove("is-show"), 1800);
        };
        document.querySelectorAll("[data-toast]").forEach((button) => {
            button.addEventListener("click", () => showToast(button.dataset.toast));
        });
        document.addEventListener("click", (event) => {
            const sidebar = document.getElementById("sidebar");
            if (innerWidth <= 680 && sidebar.classList.contains("is-open") && !sidebar.contains(event.target)) {
                sidebar.classList.remove("is-open");
            }
        });
        ${config.script || ""}
    </script>
</body>
</html>`;
}

const inboundModules = [
    ["inbound-receive-list.html", "收", "收货任务"],
    ["inbound-receive-scan.html", "扫", "按单扫描"],
    ["inbound-flash.html", "闪", "一键闪入"],
    ["inbound-no-bill.html", "无", "无单入库"],
    ["inbound-case.html", "箱", "装箱入库"],
    ["inbound-shelve-list.html", "架", "上架任务"],
    ["inbound-shelve-scan.html", "上", "上架扫描"],
    ["inbound-pai.html", "⋯", "更多..."],
];

const outboundModules = [
    ["outbound-picking-list.html", "拣", "拣货任务"],
    ["outbound-picking-scan.html", "下", "拣货下架"],
    ["outbound-plate-scan.html", "拍", "扫拍下架"],
    ["outbound-matching.html", "配", "常规配货"],
    ["outbound-case-pack.html", "箱", "扫描装箱"],
    ["outbound-package-scan.html", "验", "打包校验"],
    ["outbound-return-scan.html", "退", "销售退货"],
    ["outbound-flash.html", "⋯", "更多..."],
];

const inventoryModules = [
    ["inventory-transfer.html", "移", "货位转移"],
    ["inventory-check-list.html", "盘", "盘点任务"],
    ["inventory-holder-task.html", "占", "占位转移"],
    ["inventory-query.html", "查", "库存查询"],
    ["inventory-warning.html", "警", "库存预警"],
    ["inventory-history.html", "测", "库存监测"],
    ["inventory-expiry.html", "期", "保质期预警"],
    ["inventory-product.html", "⋯", "更多..."],
];

function moduleGrid(items) {
    return `<div class="module-grid">${items
        .map(
            ([href, icon, label]) => `
        <a class="module ${label.includes("更多") ? "module--more" : ""}" href="${href}">
            <span class="module__icon">${icon}</span><span>${label}</span>
        </a>`,
        )
        .join("")}</div>`;
}

function metric(label, value, unit, foot) {
    return `<article class="metric">
        <div class="metric__label">${label}</div>
        <div class="metric__value">${value}<small>${unit}</small></div>
        <div class="metric__foot">${foot}</div>
    </article>`;
}

function homePage(config) {
    const modules =
        config.section === "outbound"
            ? outboundModules
            : config.section === "inventory"
              ? inventoryModules
              : inboundModules;
    const metrics =
        config.section === "outbound"
            ? [
                  ["今日拣货", "18", "件", "昨日拣货量 : 0 件"],
                  ["拣货完成率", "0", "%", "昨日拣货率 : 0 %"],
                  ["今日出库", "2", "件", "昨日出库量 : 0 件"],
                  ["出库完成率", "0", "%", "昨日出库率 : 0 %"],
              ]
            : config.section === "inventory"
              ? [
                    ["库存总量", "12.8", "万件", "较昨日 +1.6%"],
                    ["货位占用", "82", "%", "可用货位 1,284 个"],
                    ["今日变动", "2,306", "件", "入库 2,302 / 出库 4 件"],
                    ["占位任务", "6", "单", "待处理 3 单"],
                ]
              : [
                    ["今日入库", "2,302", "件", "昨日入库量 : 0 件"],
                    ["入库完成率", "100", "%", "昨日入库率 : 0 %"],
                    ["今日上架", "2,300", "件", "昨日上架量 : 0 件"],
                    ["上架完成率", "100", "%", "昨日上架率 : 0 %"],
                ];

    const tasks =
        config.section === "outbound"
            ? [
                  ["CK202611300001", "波次完成", "测试货主", "2件"],
                  ["SO202611260002", "波次完成", "诚信贸易", "8件"],
                  ["SO202611230002", "拣货中", "诚信贸易", "4件"],
                  ["SO202610300001", "拣货中", "诚信贸易", "100件"],
              ]
            : [
                  ["PO202609170002", "审核成功", "诚信贸易", "200件"],
                  ["PO202609090001", "审核成功", "测试货主", "30件"],
                  ["PO202609030001", "审核成功", "诚信贸易", "200件"],
                  ["PO202608240002", "审核成功", "测试货主", "1件"],
              ];

    const taskTitle = config.section === "outbound" ? "出库任务" : "收货任务";
    return `
    <section class="home-hero">
        ${moduleGrid(modules)}
        <div class="metric-grid">${metrics.map((item) => metric(...item)).join("")}</div>
    </section>
    <section class="panel">
        <div class="panel__head">
            <strong class="panel__title">${taskTitle}</strong>
            <a class="panel__more" href="${config.section === "outbound" ? "outbound-package-list.html" : "inbound-receive-list.html"}">更多...</a>
        </div>
        <div class="task-list">
            ${tasks
                .map(
                    ([code, status, owner, qty]) => `
                <article class="task-card">
                    <div class="task-card__top">
                        <div>
                            <div class="task-card__code">${code}</div>
                            <div class="task-card__meta"><span>物联网仓</span><span>${owner}</span></div>
                        </div>
                        <span class="status ${status.includes("完成") || status.includes("成功") ? "status--success" : "status--warning"}">${status}</span>
                    </div>
                    <div class="task-card__meta"><span class="task-card__qty">${qty}</span></div>
                </article>`,
                )
                .join("")}
        </div>
    </section>`;
}

function listPage(config) {
    return [`
    <div class="search-bar">
        <label class="search-bar__box"><span>⌕</span><input id="listSearch" placeholder="${config.searchPlaceholder}"></label>
        <button class="search-bar__btn" type="button" data-toast="已完成查询">搜索</button>
    </div>
    <div class="filter-chips" id="filterChips">
        <button class="filter-chip filter-chip--active" type="button" data-filter="all">全部 ⌄</button>
        ${(config.filters || ["货主", "仓库", "其他"])
            .map((item, index) => `<button class="filter-chip" type="button" data-filter="${item}">${item} ${index === 2 ? "⇅" : "⌄"}</button>`)
            .join("")}
    </div>
    <div class="list-result" id="listResult">
        ${config.items
            .map(
                (item) => `
            <article class="list-card" data-search="${Object.values(item).flat().join(" ")}" data-filter="${item.filter || ""}">
                <div class="list-card__head">
                    <div class="list-card__title">${item.title}</div>
                    <div class="list-card__tags">${item.tags.map((tag) => `<span class="status ${tag.type || "status--default"}">${tag.text}</span>`).join("")}</div>
                </div>
                <div class="list-card__body">${item.fields.map(([key, value]) => `<span>${key}：<strong>${value}</strong></span>`).join("")}</div>
                <div class="list-card__actions">${(item.actions || ["查看"])
                    .map((action) => `<button class="btn btn--sm ${action.includes("入库") || action.includes("领取") ? "btn--primary" : action.includes("上架") ? "btn--success" : ""}" type="button" data-toast="${action}操作已触发">${action}</button>`)
                    .join("")}</div>
            </article>`,
            )
            .join("")}
        <div class="scan-empty" id="emptyList" hidden><div><div class="scan-empty__art"><i class="scan-empty__lens"></i></div><div class="scan-empty__text">没有符合条件的数据</div></div></div>
    </div>`,
    `
    const search = document.getElementById("listSearch");
    const cards = [...document.querySelectorAll(".list-card")];
    const empty = document.getElementById("emptyList");
    const chips = [...document.querySelectorAll(".filter-chip")];
    let currentFilter = "all";
    const refresh = () => {
        const keyword = search.value.trim().toLowerCase();
        let visible = 0;
        cards.forEach((card) => {
            const matchedKeyword = !keyword || card.dataset.search.toLowerCase().includes(keyword);
            const matchedFilter = currentFilter === "all" || !card.dataset.filter || card.dataset.filter.includes(currentFilter);
            const show = matchedKeyword && matchedFilter;
            card.classList.toggle("is-hidden", !show);
            if (show) visible += 1;
        });
        empty.hidden = visible > 0;
    };
    search.addEventListener("input", refresh);
    chips.forEach((chip) => chip.addEventListener("click", () => {
        chips.forEach((item) => item.classList.remove("filter-chip--active"));
        chip.classList.add("filter-chip--active");
        currentFilter = chip.dataset.filter;
        refresh();
    }));
    `];
}

function scanPage(config) {
    const fields = config.fields
        .map(
            ([label, placeholder, value = ""]) => `
        <div class="scan-row">
            <label>${label}</label>
            <input value="${value}" placeholder="${placeholder}" autocomplete="off">
            <span class="scan-row__icon">${label.includes("条码") || label.includes("号") ? "▥" : "⌄"}</span>
        </div>`,
        )
        .join("");
    return [`
    <section class="scan-page">
        <form class="scan-form" id="scanForm">
            ${fields}
            ${config.note ? `<div class="scan-note">${config.note}</div>` : ""}
        </form>
        <div class="scan-summary">
            <div class="scan-summary__item"><div class="scan-summary__label">明细条数</div><div class="scan-summary__value" data-summary="rows">${config.demoRows?.length || 0}</div></div>
            <div class="scan-summary__item"><div class="scan-summary__label">已扫明细</div><div class="scan-summary__value" data-summary="scanned">${config.demoRows?.length || 0}</div></div>
            <div class="scan-summary__item"><div class="scan-summary__label">商品数量</div><div class="scan-summary__value" data-summary="qty">${config.totalQty || 0}</div></div>
            <div class="scan-summary__item"><div class="scan-summary__label">已扫数量</div><div class="scan-summary__value" data-summary="done">${config.totalQty || 0}</div></div>
        </div>
        <div class="scan-toolbar">
            <strong class="scan-toolbar__title">扫描明细列表</strong>
            <div class="scan-toolbar__actions">
                ${(config.tools || ["补打"]).map((item) => `<button class="btn btn--sm" type="button" data-toast="${item}操作已触发">${item}</button>`).join("")}
            </div>
        </div>
        <div class="scan-detail">
            ${config.demoRows?.length ? `
            <table class="scan-table">
                <thead><tr><th>商品 / 单据</th><th>数量</th><th>货位</th><th>状态</th></tr></thead>
                <tbody id="scanRows">${config.demoRows
                    .map(
                        (row) => `<tr><td title="${row[0]}">${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td><td><span class="status status--success">${row[3]}</span></td></tr>`,
                    )
                    .join("")}</tbody>
            </table>` : `
            <div class="scan-empty" id="scanEmpty">
                <div><div class="scan-empty__art"><i class="scan-empty__lens"></i></div><div class="scan-empty__text">~ 空空如也 ~</div><button class="btn btn--sm" style="margin-top:12px" type="button" data-toast="已刷新">刷新一下</button></div>
            </div>
            <table class="scan-table" hidden><thead><tr><th>商品 / 单据</th><th>数量</th><th>货位</th><th>状态</th></tr></thead><tbody id="scanRows"></tbody></table>`}
        </div>
        <div class="progress-line"><span>完成率：<b id="progressText">${config.demoRows?.length ? "100" : "0"}%</b></span><span class="progress-line__bar"><i id="progressBar" style="width:${config.demoRows?.length ? "100" : "0"}%"></i></span></div>
        <div class="bottom-actions">
            <button class="btn btn--danger" type="button" id="resetScan">重置</button>
            <button class="btn btn--primary" type="button" data-toast="${config.saveText || "保存成功"}">${config.saveText || "保存"}</button>
        </div>
    </section>`,
    `
    const scanForm = document.getElementById("scanForm");
    const scanRows = document.getElementById("scanRows");
    const scanTable = scanRows?.closest("table");
    const scanEmpty = document.getElementById("scanEmpty");
    let rowCount = ${config.demoRows?.length || 0};
    let doneQty = ${config.totalQty || 0};
    const updateSummary = () => {
        document.querySelector('[data-summary="rows"]').textContent = rowCount;
        document.querySelector('[data-summary="scanned"]').textContent = rowCount;
        document.querySelector('[data-summary="qty"]').textContent = Math.max(doneQty, rowCount);
        document.querySelector('[data-summary="done"]').textContent = doneQty;
        const progress = rowCount ? Math.min(100, 30 + rowCount * 24) : 0;
        document.getElementById("progressText").textContent = progress + "%";
        document.getElementById("progressBar").style.width = progress + "%";
    };
    scanForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const values = [...scanForm.querySelectorAll("input")].map((input) => input.value.trim());
        const code = values.find(Boolean);
        if (!code) {
            showToast("请先扫描或输入单号");
            return;
        }
        rowCount += 1;
        doneQty += 1;
        if (scanTable) scanTable.hidden = false;
        if (scanEmpty) scanEmpty.hidden = true;
        const tr = document.createElement("tr");
        tr.innerHTML = '<td title="' + code + '">' + code + '</td><td>1</td><td>' + (values[1] || "LC-010201") + '</td><td><span class="status status--success">已扫描</span></td>';
        scanRows.prepend(tr);
        updateSummary();
        showToast("扫描成功");
        scanForm.querySelectorAll("input")[0].focus();
    });
    scanForm.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            scanForm.requestSubmit();
        }
    });
    document.getElementById("resetScan").addEventListener("click", () => {
        rowCount = 0;
        doneQty = 0;
        scanRows.innerHTML = "";
        if (scanTable) scanTable.hidden = true;
        if (scanEmpty) scanEmpty.hidden = false;
        updateSummary();
        showToast("已重置扫描数据");
    });
    `];
}

function statisticsPage() {
    return `
    <section class="stat-kpi-grid">
        ${[
            ["今日单量", "500"],
            ["今日送达", "500"],
            ["在途单量", "500"],
            ["车辆总数", "500"],
            ["任务中车辆", "500"],
            ["报警车辆", "500"],
        ].map(([label, value]) => `<article class="stat-kpi"><div class="stat-kpi__label">${label}</div><div class="stat-kpi__value">${value}</div></article>`).join("")}
    </section>
    <section class="chart-panel">
        <div class="chart-panel__head"><strong class="chart-panel__title">今日运单趋势</strong><span class="chart-panel__tag">今日</span></div>
        <div class="bar-chart">${[38, 52, 44, 70, 61, 82, 57, 74, 88, 66].map((height) => `<span style="height:${height}%"></span>`).join("")}</div>
    </section>
    <section class="chart-panel">
        <div class="chart-panel__head"><strong class="chart-panel__title">近七日报警处理</strong><span class="chart-panel__tag">已处理 1,008 次</span></div>
        <div class="list-card__body" style="grid-template-columns:1fr 1fr">
            <span>准时送达率：<strong>82.87%</strong></span>
            <span>平均配送时长：<strong>26 分钟</strong></span>
            <span>今日报警：<strong>12 次</strong></span>
            <span>已处理：<strong>10 次</strong></span>
        </div>
    </section>`;
}

function myCenterPage() {
    const settings = [
        ["user-profile.html", "资", "用户资料", "姓名、联系方式与头像"],
        ["change-password.html", "密", "修改密码", "更新登录密码"],
        ["#", "语", "语言", "简体中文"],
        ["#", "服", "PDA 扫码配置服务器地址", "http://dzb.wms.kim"],
        ["#", "刷", "重新加载页面", "发布新版后点此拉取最新代码"],
        ["#", "蓝", "查询蓝牙", "蓝牙：未连接"],
        ["#", "打", "测试打印", "打印设备状态"],
        ["#", "退", "注销登录", "退出当前账号"],
    ];
    return `
    <section class="profile-card">
        <div class="profile-card__top"><div><div class="profile-card__name">超级管理员</div><div class="profile-card__phone">18600336433</div></div><span style="font-size:22px">⚙</span></div>
        <div class="profile-card__badges"><span>仓库主管</span><span>账套：2-000000</span></div>
        <div class="profile-card__company">北京测试科技有限公司</div>
    </section>
    <section class="settings-list">
        ${settings
            .map(
                ([href, icon, title, desc]) => `
            <a class="settings-item" href="${href}" ${href === "#" ? `onclick="showToast('演示功能');return false"` : ""}>
                <span class="settings-item__icon">${icon}</span>
                <span class="settings-item__main"><span class="settings-item__title">${title}</span><span class="settings-item__desc">${desc}</span></span>
                <span class="settings-item__arrow">›</span>
            </a>`,
            )
            .join("")}
    </section>
    <div style="padding:18px 0;text-align:center;color:#a1a8b4;font-size:11px">WMS PDA 版本号：1.2.6</div>`;
}

function formPage(config) {
    return [`
    <div class="section-title"><strong>${config.formTitle}</strong><span style="color:#9aa1ad;font-size:11px">* 为必填项</span></div>
    <form class="form-card" id="profileForm">
        ${config.fields
            .map(
                ([label, value, type = "text", required = false, placeholder = "请输入内容"]) => `
            <div class="field-row">
                <label>${required ? "<span>*</span>" : ""}${label}</label>
                ${type === "textarea" ? `<textarea placeholder="${placeholder}" ${required ? "required" : ""}>${value}</textarea>` : `<input type="${type}" value="${value}" placeholder="${placeholder}" ${required ? "required" : ""} ${type === "text" && label === "账号" ? "readonly" : ""}>`}
            </div>`,
            )
            .join("")}
    </form>
    <div class="form-footer"><button class="btn btn--primary" type="button" id="formSave">${config.saveText || "保存"}</button></div>`,
    `
    document.getElementById("formSave").addEventListener("click", () => {
        const blank = [...document.querySelectorAll("#profileForm input[required], #profileForm textarea[required]")].find((input) => !input.value.trim());
        if (blank) {
            showToast("请完整填写必填项");
            blank.focus();
            return;
        }
        showToast("${config.saveText || "保存成功"}");
        document.getElementById("profileForm").requestSubmit?.();
    });
    document.getElementById("profileForm").addEventListener("submit", (event) => event.preventDefault());
    `];
}

const listItems = {
    receive: [
        {
            title: "CG20261110002",
            tags: [{ text: "部分交货", type: "status--warning" }, { text: "待上架", type: "status--success" }],
            fields: [["来源单号", "CG20261110002"], ["经手人", "超级管理员"], ["仓库", "物联网仓"], ["货主", "诚信贸易"], ["供应商", "益海粮油"], ["合计数量", "800 件"]],
            actions: ["查看", "一键入库"],
        },
        {
            title: "CG20260917002",
            tags: [{ text: "审核成功", type: "status--success" }, { text: "待上架", type: "status--success" }],
            fields: [["来源单号", "CG20260917002"], ["经手人", "超级管理员"], ["仓库", "物联网仓"], ["货主", "诚信贸易"], ["供应商", "益海粮油"], ["合计数量", "200 件"]],
            actions: ["查看", "一键入库"],
        },
        {
            title: "SQ20260713001",
            tags: [{ text: "审核成功", type: "status--success" }, { text: "待上架", type: "status--success" }],
            fields: [["来源单号", "SQ20260713001"], ["经手人", "诚信贸易"], ["仓库", "物联网仓"], ["货主", "诚信贸易"], ["供应商", "益海粮油"], ["合计数量", "200 件"]],
            actions: ["查看", "一键入库"],
        },
    ],
    shelve: [
        {
            title: "SJ20261130004",
            tags: [{ text: "PDA按单扫描入库", type: "status--info" }, { text: "待上架", type: "status--warning" }],
            fields: [["仓库名称", "物联网仓"], ["货主名称", "诚信贸易"], ["供应商", "益海粮油"], ["经手人", "超级管理员"], ["待上架数量", "2 件"], ["已上架数量", "0 件"]],
            actions: ["扫拍", "LPN", "领取任务"],
        },
        {
            title: "SJ20261118001",
            tags: [{ text: "PC装箱入库", type: "status--info" }, { text: "待上架", type: "status--warning" }],
            fields: [["仓库名称", "WS01"], ["货主名称", "广州A"], ["供应商", "GA001"], ["经手人", "测试用户01"], ["待上架数量", "10 件"], ["已上架数量", "0 件"]],
            actions: ["扫拍", "LPN"],
        },
    ],
    picking: [
        {
            title: "BC20261123001",
            tags: [{ text: "拣货中", type: "status--warning" }],
            fields: [["仓库", "物联网仓"], ["拣货人", "测试用户01"], ["货主", "诚信贸易"], ["拣货数量", "0 件"], ["合计数量", "4 件"], ["单据类型", "调拨出库单"]],
            actions: ["摘果下架", "扫拍下架", "箱号下架", "任意扫描"],
        },
        {
            title: "BC20260611006",
            tags: [{ text: "拣货中", type: "status--warning" }],
            fields: [["仓库", "物联网仓"], ["拣货人", "超级管理员"], ["货主", "诚信贸易"], ["拣货数量", "0 件"], ["合计数量", "190 件"], ["单据类型", "常规出库单"]],
            actions: ["摘果下架", "扫拍下架", "箱号下架"],
        },
    ],
    package: [
        {
            title: "AA202611240002",
            tags: [{ text: "已配货", type: "status--success" }],
            fields: [["仓库", "物联网仓"], ["货主", "诚信贸易"], ["快递公司", "快递交接"], ["发货人", "超级管理员"], ["订单数量", "1 单"], ["合计数量", "4 件"]],
            actions: ["打包", "一键发车", "一键出库"],
        },
        {
            title: "AA202611230001",
            tags: [{ text: "已配货", type: "status--success" }],
            fields: [["仓库", "物联网仓"], ["货主", "诚信贸易"], ["快递公司", "快递交接"], ["发货人", "超级管理员"], ["订单数量", "1 单"], ["合计数量", "1 件"]],
            actions: ["打包", "一键发车"],
        },
    ],
    check: [
        {
            title: "SC202611120002",
            tags: [{ text: "待盘点", type: "status--warning" }],
            fields: [["货主名称", "诚信贸易"], ["仓库", "测试库"], ["盘点类型", "常规盘点"], ["经手人", "超级管理员"], ["账面库存", "24 件"], ["盘点数量", "0 件"]],
            actions: ["盘点", "领取任务"],
        },
        {
            title: "SC20261119002",
            tags: [{ text: "盘点中", type: "status--info" }],
            fields: [["货主名称", "诚信贸易"], ["仓库", "测试库"], ["盘点类型", "常规盘点"], ["经手人", "超级管理员"], ["账面库存", "352 件"], ["盘点数量", "0 件"]],
            actions: ["继续盘点"],
        },
    ],
    inventory: [
        {
            title: "德芙冰淇淋【20支】香草巧克力味",
            tags: [{ text: "库存充足", type: "status--success" }],
            fields: [["商品条码", "6935722000156"], ["库存量", "100 盒"], ["货主", "大连冷库货主"], ["仓库", "物联网仓"], ["货位", "ceshi-10010101"], ["到期日期", "2026-12-30"]],
            filter: "仓库",
            actions: ["查看", "调整"],
        },
        {
            title: "鲁花5S压榨一级花生油",
            tags: [{ text: "库存充足", type: "status--success" }],
            fields: [["商品条码", "6916168616554"], ["库存量", "2 瓶"], ["货主", "诚信贸易"], ["仓库", "物联网仓"], ["货位", "收货位"], ["到期日期", "2026-11-30"]],
            filter: "仓库",
            actions: ["查看"],
        },
        {
            title: "鲁花大豆油 5L",
            tags: [{ text: "正常", type: "status--info" }],
            fields: [["商品条码", "6916168616668"], ["库存量", "400 瓶"], ["货主", "诚信贸易"], ["仓库", "物联网仓"], ["货位", "LC-060103"], ["到期日期", "2027-11-23"]],
            filter: "仓库",
            actions: ["查看", "移库"],
        },
    ],
    product: [
        {
            title: "伊利甄稀醇真原味柠檬味流心",
            tags: [{ text: "在售", type: "status--success" }],
            fields: [["品名", "伊利甄稀醇真原味柠檬味流心"], ["编号", "310130026"], ["条码", "6922035018036"], ["规格", "20支/盒"], ["货主", "大连冷库货主"], ["零售价", "¥0"]],
            actions: ["查看"],
        },
        {
            title: "德芙棒支冰淇淋",
            tags: [{ text: "在售", type: "status--success" }],
            fields: [["品名", "德芙棒支冰淇淋"], ["编号", "310120005"], ["条码", "6935722000156"], ["规格", "20支/盒"], ["货主", "大连冷库货主"], ["零售价", "¥0"]],
            actions: ["查看"],
        },
    ],
};

const pages = [];

pages.push({
    file: "index.html",
    title: "入库",
    headerTitle: "WMS PDA端",
    section: "inbound",
    render: () => homePage({ section: "inbound" }),
});
pages.push({
    file: "outbound-home.html",
    title: "出库",
    headerTitle: "WMS PDA端",
    section: "outbound",
    render: () => homePage({ section: "outbound" }),
});
pages.push({
    file: "inventory-home.html",
    title: "库存",
    headerTitle: "WMS PDA端",
    section: "inventory",
    render: () => homePage({ section: "inventory" }),
});
pages.push({
    file: "statistics.html",
    title: "统计分析",
    headerTitle: "统计分析",
    section: "inventory",
    render: statisticsPage,
});
pages.push({
    file: "user-center.html",
    title: "用户中心",
    headerTitle: "用户中心",
    section: "my",
    render: myCenterPage,
});

const listConfigs = [
    ["inbound-receive-list.html", "收货任务", "单号/运单/商品编号/条码/品名", "receive"],
    ["inbound-shelve-list.html", "上架任务", "上架单号/预到货单号/条码/品名", "shelve"],
    ["outbound-picking-list.html", "拣货任务", "波次/出库单/商品编号/条码/品名", "picking"],
    ["outbound-package-list.html", "出库任务", "单号/ERP单号/商品编号/条码/品名", "package"],
    ["inventory-check-list.html", "盘点任务", "盘点单号/商品编号/条码/品名", "check"],
    ["inventory-query.html", "库存查询", "商品/仓库/条码/货位", "inventory"],
    ["inventory-product.html", "商品信息", "商品编号/名称/条码", "product"],
];

for (const [file, title, searchPlaceholder, key] of listConfigs) {
    pages.push({
        file,
        title,
        headerTitle: title,
        section: file.startsWith("outbound") ? "outbound" : file.startsWith("inventory") ? "inventory" : "inbound",
        render: () => listPage({ searchPlaceholder, items: listItems[key] }),
    });
}

const scanConfigs = [
    {
        file: "inbound-receive-scan.html",
        title: "收货扫描",
        fields: [["扫描单号", "请扫描单号/运单/商品编号/条码/品名"], ["收货位", "请选择收货位"], ["商品条码", "请扫描商品条码/商品名"], ["扫描数量", "请输入数量", "1"]],
        tools: ["补打"],
        demoRows: [["PO202609170002 · 鲁花花生油", "2", "收货位", "已扫描"], ["6935722000156 · 德芙冰淇淋", "100", "LC-010201", "已扫描"]],
        totalQty: 102,
    },
    {
        file: "inbound-shelve-scan.html",
        title: "上架扫描",
        fields: [["扫描单号", "请扫描上架单号/来源单号"], ["上架货位", "请扫描上架货位"], ["商品条码", "请扫描商品条码或箱号"], ["扫描数量", "请输入数量", "1"]],
        demoRows: [["SJ20261130004 · 德芙冰淇淋", "2", "LC-010201", "已上架"]],
        totalQty: 2,
    },
    {
        file: "inbound-flash.html",
        title: "一键闪入",
        fields: [["扫描单号", "请扫描出库单号/预到货单号"], ["上架货位", "请扫描上架货位"], ["商品条码", "请扫描商品条码"], ["扫描数量", "请输入数量", "1"]],
        saveText: "一键闪入",
    },
    {
        file: "inbound-pai.html",
        title: "扫拍入库",
        fields: [["扫描拍号", "请输入拍号"], ["收货位", "请选择收货位"]],
        tools: [],
    },
    {
        file: "inbound-stacking.html",
        title: "收货区码盘",
        fields: [["仓库名称", "请选择仓库名称", "物联网仓"], ["收货位", "请选择收货位"], ["商品条码", "请扫描商品条码"], ["扫描数量", "请输入数量", "1"]],
        saveText: "确认码盘",
    },
    {
        file: "inbound-no-bill.html",
        title: "无单入库扫描",
        fields: [["仓库名称", "物联网仓", "物联网仓"], ["收货位", "请选择收货位"], ["商品条码", "请扫描商品条码"], ["扫描数量", "请输入数量", "1"]],
    },
    {
        file: "inbound-case.html",
        title: "装箱入库",
        fields: [["商品条码", "请扫描商品条码"], ["扫描单号", "请扫描预到货单号/来源单号"], ["收货位", "请选择收货位"]],
        note: "请按箱规扫描，完成装箱后提交入库。",
    },
    {
        file: "outbound-matching.html",
        title: "常规配货",
        fields: [["波次号", "请扫描波次号"], ["商品条码", "请扫描商品条码"], ["扫描数量", "请输入数量", "1"]],
    },
    {
        file: "outbound-package-scan.html",
        title: "打包校验",
        fields: [["扫描单号", "请扫描快递号/出库单号"], ["扫描数量", "请输入数量", "1"]],
        tools: [],
    },
    {
        file: "outbound-case-pack.html",
        title: "扫描装箱",
        fields: [["扫描单号", "请扫描出库单号/快递号/ERP单号"], ["箱号", "请扫描箱号"], ["商品条码", "请扫描商品条码"], ["扫描数量", "请输入数量", "1"]],
        tools: [],
    },
    {
        file: "outbound-plate-scan.html",
        title: "扫拍打包",
        fields: [["扫描单号", "请扫描快递号/出库单号"], ["托号", "请扫描托盘号"]],
        tools: [],
        note: "扫拍订单不可为空，请先扫描托盘号。",
    },
    {
        file: "outbound-flash.html",
        title: "一键闪出",
        fields: [["扫描单号", "请扫描出库单号"], ["扫描数量", "请输入数量", "1"]],
        saveText: "一键闪出",
    },
    {
        file: "outbound-batch-pack.html",
        title: "波次打包",
        fields: [["波次号", "请扫描波次号"], ["商品条码", "请扫描商品条码"], ["扫描数量", "请输入数量", "1"]],
    },
    {
        file: "outbound-return-scan.html",
        title: "销售退货扫描",
        fields: [["出库单号", "请扫描出库单号"], ["仓库名称", "请选择仓库名称", "物联网仓"], ["货主名称", "请选择货主名称", "诚信贸易"], ["退货原因", "请输入退货原因"]],
    },
    {
        file: "outbound-picking-scan.html",
        title: "拣货下架",
        fields: [["扫描波次号", "请扫描波次号"], ["下架理货位", "请选择下架理货位"], ["商品条码", "请扫描商品条码"]],
        demoRows: [["BC20261123001 · 鲁花大豆油", "4", "A-02010210", "已下架"]],
        totalQty: 4,
    },
    {
        file: "outbound-send-check.html",
        title: "发货校验",
        fields: [["扫描单号", "请扫描快递号/出库单号"], ["扫描数量", "请输入数量", "1"]],
        tools: [],
    },
    {
        file: "inventory-transfer.html",
        title: "货位转移",
        fields: [["源货位", "请扫描原货位"], ["目标货位", "请扫描目标货位"], ["商品条码", "请扫描商品条码"], ["扫描数量", "请输入数量", "1"]],
    },
    {
        file: "inventory-holder-scan.html",
        title: "占位转移扫描",
        fields: [["原货位", "请输入原货位号"], ["目标货位", "请输入目标货位"], ["商品条码", "请扫描商品条码"], ["扫描数量", "请输入数量", "1"]],
    },
    {
        file: "inventory-adjust.html",
        title: "库存调整",
        fields: [["货位码", "请扫描货位码"], ["商品条码", "请扫描商品条码"], ["实际数量", "请输入数量", "0"]],
        saveText: "提交调整",
    },
    {
        file: "inventory-check-scan.html",
        title: "盘点扫描",
        fields: [["盘点单号", "请输入盘点单号"], ["商品条码", "请扫描商品条码"], ["扫描数量", "请输入数量", "1"]],
    },
];

for (const config of scanConfigs) {
    pages.push({
        file: config.file,
        title: config.title,
        headerTitle: config.title,
        section: config.file.startsWith("outbound") ? "outbound" : config.file.startsWith("inventory") ? "inventory" : "inbound",
        render: () => scanPage(config),
    });
}

pages.push({
    file: "inventory-holder-task.html",
    title: "占位转移任务",
    headerTitle: "占位转移任务",
    section: "inventory",
    render: () =>
        listPage({
            searchPlaceholder: "单号/商品/货位",
            filters: ["货主", "仓库", "状态"],
            items: [
                {
                    title: "ST20261130001",
                    tags: [{ text: "待转移", type: "status--warning" }],
                    fields: [["商品", "鲁花大豆油5L"], ["原货位", "下架理货位"], ["目标货位", "A-02010210"], ["占位数量", "4 件"], ["货主", "诚信贸易"], ["创建时间", "11-30 09:33"]],
                    actions: ["查看", "开始转移"],
                },
                {
                    title: "ST20261129003",
                    tags: [{ text: "转移中", type: "status--info" }],
                    fields: [["商品", "鲁花5S花生油"], ["原货位", "A-01010107"], ["目标货位", "A-02020210"], ["占位数量", "2 件"], ["货主", "诚信贸易"], ["创建时间", "11-29 14:12"]],
                    actions: ["继续转移"],
                },
            ],
        }),
});

pages.push({
    file: "inventory-holder-query.html",
    title: "占位查询",
    headerTitle: "占位查询",
    section: "inventory",
    render: () =>
        listPage({
            searchPlaceholder: "请输入单据编号",
            filters: ["货主", "仓库", "其他"],
            items: [
                {
                    title: "鲁花大豆油5L",
                    tags: [{ text: "占位中", type: "status--info" }],
                    fields: [["单据编号", "SO202611260002"], ["货位", "A-02010210"], ["剩余占位量", "4 件"], ["仓库", "物联网仓"], ["货主", "诚信贸易"], ["生产日期", "2025-11-18"]],
                    actions: ["查看"],
                },
                {
                    title: "鲁花5S压榨一级花生油",
                    tags: [{ text: "占位中", type: "status--info" }],
                    fields: [["单据编号", "SO202611090002"], ["货位", "A-02020210"], ["剩余占位量", "4 件"], ["仓库", "物联网仓"], ["货主", "诚信贸易"], ["生产日期", "2025-12-01"]],
                    actions: ["查看"],
                },
            ],
        }),
});

pages.push({
    file: "inventory-warning.html",
    title: "库存预警",
    headerTitle: "库存预警",
    section: "inventory",
    render: () =>
        listPage({
            searchPlaceholder: "请输入商品编号",
            filters: ["货主", "仓库", "其他"],
            items: [
                {
                    title: "电源",
                    tags: [{ text: "低库存", type: "status--danger" }],
                    fields: [["商品编号", "69123"], ["仓库", "物联网仓"], ["货主", "中科物联"], ["当前库存", "13 件"], ["安全库存", "30 件"], ["货位", "A-01010101"]],
                    actions: ["查看", "补货"],
                },
                {
                    title: "德芙棒支冰淇淋",
                    tags: [{ text: "临期", type: "status--warning" }],
                    fields: [["商品编号", "310120005"], ["仓库", "物联网仓"], ["货主", "大连冷库货主"], ["当前库存", "100 盒"], ["安全库存", "50 盒"], ["到期日期", "2026-12-30"]],
                    actions: ["查看"],
                },
            ],
        }),
});

pages.push({
    file: "inventory-expiry.html",
    title: "保质期预警",
    headerTitle: "保质期预警",
    section: "inventory",
    render: () =>
        listPage({
            searchPlaceholder: "请输入商品编号",
            filters: ["货主", "仓库", "其他"],
            items: [
                {
                    title: "电源",
                    tags: [{ text: "已过期", type: "status--danger" }],
                    fields: [["商品编号", "69123"], ["仓库", "物联网仓"], ["货主", "中科物联"], ["库存量", "13 件"], ["效期", "2024-07-16"], ["货位", "A-01010101"]],
                    actions: ["查看"],
                },
                {
                    title: "纳恩博平衡车Spro黑色欧版",
                    tags: [{ text: "已过期", type: "status--danger" }],
                    fields: [["商品编号", "10020400034"], ["仓库", "物联网仓"], ["货主", "中科物联"], ["库存量", "5 件"], ["效期", "2024-07-23"], ["货位", "A-01010101"]],
                    actions: ["查看"],
                },
            ],
        }),
});

pages.push({
    file: "inventory-age.html",
    title: "库龄预警",
    headerTitle: "库龄预警",
    section: "inventory",
    render: () =>
        listPage({
            searchPlaceholder: "请输入商品编号",
            filters: ["货主", "仓库", "其他"],
            items: [
                {
                    title: "鲁花大豆油5L",
                    tags: [{ text: "超 365 天", type: "status--danger" }],
                    fields: [["商品编号", "01330113003"], ["仓库", "物联网仓"], ["货主", "诚信贸易"], ["库存量", "6 件"], ["入库库龄", "371 天"], ["货位", "A-02010210"]],
                    actions: ["查看"],
                },
                {
                    title: "鲁花大豆油5L",
                    tags: [{ text: "超 365 天", type: "status--danger" }],
                    fields: [["商品编号", "01330113003"], ["仓库", "物联网仓"], ["货主", "诚信贸易"], ["库存量", "1 件"], ["入库库龄", "375 天"], ["货位", "A-01020212"]],
                    actions: ["查看"],
                },
            ],
        }),
});

pages.push({
    file: "inventory-history.html",
    title: "库存监测",
    headerTitle: "库存监测",
    section: "inventory",
    render: () =>
        listPage({
            searchPlaceholder: "请输入单据编号",
            filters: ["货主", "仓库", "其他"],
            items: [
                {
                    title: "德芙棒支冰淇淋",
                    tags: [{ text: "PC一键入库", type: "status--info" }],
                    fields: [["单据编号", "YH202611300007"], ["货位", "ceshi-10010101"], ["入库数量", "100 件"], ["出库数量", "0 件"], ["操作前数量", "0 件"], ["最终数量", "100 件"]],
                    actions: ["查看"],
                },
                {
                    title: "伊利甄稀流心冰淇淋",
                    tags: [{ text: "PDA按单扫描入库", type: "status--info" }],
                    fields: [["单据编号", "YH202611300005"], ["货位", "LD-010102"], ["入库数量", "1000 件"], ["出库数量", "0 件"], ["操作前数量", "0 件"], ["最终数量", "1000 件"]],
                    actions: ["查看"],
                },
            ],
        }),
});

pages.push({
    file: "user-profile.html",
    title: "用户档案",
    headerTitle: "用户档案",
    section: "my",
    render: () =>
        formPage({
            formTitle: "基本资料",
            fields: [
                ["账号", "admin"],
                ["姓名", "超级管理员", "text", true],
                ["电子邮件", "53901784@qq.com", "email"],
                ["联系方式", "18600336433", "tel", true],
                ["描述", "", "textarea"],
            ],
        }),
});

pages.push({
    file: "change-password.html",
    title: "修改密码",
    headerTitle: "修改密码",
    section: "my",
    render: () =>
        formPage({
            formTitle: "安全设置",
            saveText: "更新密码",
            fields: [
                ["账号", "admin"],
                ["旧密码", "", "password", true, "请输入旧密码"],
                ["新密码", "", "password", true, "请输入新密码"],
                ["确认密码", "", "password", true, "请再次输入新密码"],
            ],
        }),
});

mkdirSync(OUTPUT, { recursive: true });

const written = [];
for (const page of pages) {
    const result = page.render();
    const [content, script] = Array.isArray(result)
        ? result
        : [result, ""];
    const html = shell({ ...page, script }, content);
    writeFileSync(join(OUTPUT, page.file), html);
    written.push(page.file);
}

console.log(
    `Generated ${written.length} pages:\n${written.map((file) => `- ${file}`).join("\n")}`,
);
