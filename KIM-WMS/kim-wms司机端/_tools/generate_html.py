#!/usr/bin/env python3
"""Generate one HTML entry file for every WMS driver page and popup."""

from __future__ import annotations

import html
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]

PAGES = [
    ("home", "首页", "page-home.html"),
    ("dashboard", "数据大屏", "page-dashboard.html"),
    ("delivery-tasks", "送货任务", "page-delivery-tasks.html"),
    ("pickup-tasks", "提货任务", "page-pickup-tasks.html"),
    ("check-in", "司机签到", "page-check-in.html"),
    ("queue", "排队查看", "page-queue.html"),
    ("delivery-records", "送货记录", "page-delivery-records.html"),
    ("pickup-records", "提货记录", "page-pickup-records.html"),
    ("feedback", "反馈/投诉", "page-feedback.html"),
    ("profile", "个人中心", "page-profile.html"),
]

MODALS = [
    ("an-edit", "AN 单编辑", "home", "modal-an-edit.html"),
    ("an-delete", "AN 单删除确认", "home", "modal-an-delete.html"),
    ("an-complete", "AN 单确认完成", "home", "modal-an-complete.html"),
    (
        "delivery-task-edit",
        "送货任务详情 / 新建",
        "delivery-tasks",
        "modal-delivery-task-edit.html",
    ),
    ("pickup-import", "导入提货任务", "pickup-tasks", "modal-pickup-import.html"),
    (
        "pickup-data-edit",
        "提货任务数据编辑",
        "pickup-tasks",
        "modal-pickup-data-edit.html",
    ),
    (
        "pickup-product-selector",
        "商品选择器",
        "pickup-tasks",
        "modal-pickup-product-selector.html",
    ),
    ("pickup-stock", "库存信息", "pickup-tasks", "modal-pickup-stock.html"),
    (
        "pickup-sorting-rule",
        "订单明细分拣规则",
        "pickup-tasks",
        "modal-pickup-sorting-rule.html",
    ),
    ("pickup-delete", "提货任务删除提示", "pickup-tasks", "modal-pickup-delete.html"),
    ("pickup-tip", "提货任务提示", "pickup-tasks", "modal-pickup-tip.html"),
    ("pickup-accept", "确认接单", "pickup-tasks", "modal-pickup-accept.html"),
    ("pickup-confirm", "确认提货", "pickup-tasks", "modal-pickup-confirm.html"),
    (
        "pickup-reservation",
        "提送货预约",
        "pickup-tasks",
        "modal-pickup-reservation.html",
    ),
    (
        "pickup-vehicle",
        "录入车辆信息",
        "pickup-tasks",
        "modal-pickup-vehicle.html",
    ),
    ("pickup-edit", "提货任务明细", "pickup-tasks", "modal-pickup-edit.html"),
    (
        "sign-select-order",
        "司机签到选择单号",
        "check-in",
        "modal-sign-select-order.html",
    ),
    (
        "delivery-params",
        "送货记录参数设置",
        "delivery-records",
        "modal-delivery-params.html",
    ),
    (
        "delivery-data-edit",
        "送货记录数据编辑",
        "delivery-records",
        "modal-delivery-data-edit.html",
    ),
    (
        "delivery-record-detail",
        "送货记录明细",
        "delivery-records",
        "modal-delivery-record-detail.html",
    ),
    (
        "pickup-record-detail",
        "提货记录明细",
        "pickup-records",
        "modal-pickup-record-detail.html",
    ),
    (
        "feedback-edit",
        "新建反馈 / 投诉",
        "feedback",
        "modal-feedback-edit.html",
    ),
    (
        "feedback-followup",
        "反馈跟进记录",
        "feedback",
        "modal-feedback-followup.html",
    ),
    (
        "feedback-handle",
        "处理反馈 / 投诉",
        "feedback",
        "modal-feedback-handle.html",
    ),
    ("password", "修改密码", "profile", "modal-password.html"),
]


HEAD = """<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>__TITLE__</title>
  <script>
    window.APP_CONFIG = __CONFIG__;
  </script>
  <script src="assets/vendor/vue.global.prod.js"></script>
  <script src="assets/vendor/dayjs/dayjs.min.js"></script>
  <script src="assets/vendor/dayjs/plugin/advancedFormat.js"></script>
  <script src="assets/vendor/dayjs/plugin/customParseFormat.js"></script>
  <script src="assets/vendor/dayjs/plugin/localeData.js"></script>
  <script src="assets/vendor/dayjs/plugin/quarterOfYear.js"></script>
  <script src="assets/vendor/dayjs/plugin/weekOfYear.js"></script>
  <script src="assets/vendor/dayjs/plugin/weekYear.js"></script>
  <script src="assets/vendor/dayjs/plugin/weekday.js"></script>
  <script src="assets/vendor/antd.min.js"></script>
  <script src="assets/vendor/tailwindcss.js"></script>
  <link rel="stylesheet" href="assets/vendor/reset.css">
  <link rel="stylesheet" href="assets/tos.css">
  <script defer src="assets/app.js"></script>
</head>
<body>
  <div id="app" v-cloak></div>
  <noscript>请启用浏览器 JavaScript 以查看交互原型。</noscript>
</body>
</html>
"""


def write_wrapper(
    output: Path,
    title: str,
    page_key: str,
    modal_key: str = "",
) -> None:
    config = (
        f'{{"pageKey": "{html.escape(page_key)}", '
        f'"modalKey": "{html.escape(modal_key)}"}}'
    )
    content = (
        HEAD.replace("__TITLE__", html.escape(title))
        .replace("__CONFIG__", config)
    )
    output.write_text(content, encoding="utf-8")


def build_index() -> str:
    page_cards = "\n".join(
        f"""
        <a class="index-card" href="{file_name}">
          <span class="index-card__eyebrow">业务页面</span>
          <strong>{html.escape(label)}</strong>
          <span>独立 HTML · 可直接打开</span>
        </a>"""
        for _, label, file_name in PAGES
    )
    modal_cards = "\n".join(
        f"""
        <a class="index-card index-card--modal" href="{file_name}">
          <span class="index-card__eyebrow">弹窗预览</span>
          <strong>{html.escape(label)}</strong>
          <span>对应页面：{html.escape(dict((key, name) for key, name, _ in PAGES)[page_key])}</span>
        </a>"""
        for _, label, page_key, file_name in MODALS
    )
    return f"""<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>KIM WMS 司机端 HTML 原型</title>
  <link rel="stylesheet" href="assets/vendor/reset.css">
  <link rel="stylesheet" href="assets/tos.css">
  <style>
    .index-page {{ max-width: 1440px; margin: 0 auto; padding: 28px; }}
    .index-hero {{ display:flex; align-items:flex-start; justify-content:space-between; gap:24px;
      padding:24px 26px; border:1px solid var(--tos-border-soft); border-radius:12px; background:#fff;
      box-shadow:var(--tos-shadow); }}
    .index-hero h1 {{ margin:0; font-size:24px; color:#1f2937; }}
    .index-hero p {{ max-width:680px; margin:8px 0 0; color:var(--tos-text-secondary); line-height:1.7; }}
    .index-stat {{ display:flex; gap:12px; flex-wrap:wrap; }}
    .index-stat span {{ padding:9px 12px; border-radius:8px; background:var(--tos-primary-soft);
      color:var(--tos-primary); font-size:12px; font-weight:600; white-space:nowrap; }}
    .index-section {{ margin-top:24px; padding:22px; border:1px solid var(--tos-border-soft);
      border-radius:12px; background:#fff; }}
    .index-section h2 {{ margin:0 0 16px; font-size:17px; color:#1f2937; }}
    .index-grid {{ display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; }}
    .index-card {{ display:flex; min-height:116px; flex-direction:column; padding:16px;
      border:1px solid var(--tos-border-soft); border-radius:10px; color:var(--tos-text);
      text-decoration:none; transition:.18s ease; }}
    .index-card:hover {{ border-color:#bfe7e3; box-shadow:0 4px 16px rgba(15,23,42,.04);
      transform:translateY(-1px); }}
    .index-card__eyebrow {{ color:var(--tos-text-muted); font-size:10px; font-weight:600;
      letter-spacing:.04em; }}
    .index-card strong {{ margin-top:10px; font-size:14px; }}
    .index-card > span:last-child {{ margin-top:auto; padding-top:12px; color:var(--tos-text-muted);
      font-size:11px; line-height:1.5; }}
    .index-card--modal {{ background:#fcfdfd; }}
    @media (max-width:1080px) {{ .index-grid {{ grid-template-columns:repeat(3,minmax(0,1fr)); }} }}
    @media (max-width:760px) {{
      .index-page {{ padding:14px; }}
      .index-hero {{ display:block; }}
      .index-stat {{ margin-top:16px; }}
      .index-grid {{ grid-template-columns:1fr; }}
    }}
  </style>
</head>
<body>
  <main class="index-page">
    <section class="index-hero">
      <div>
        <h1>KIM WMS 司机端 HTML 原型</h1>
        <p>依据 <code>http://dev.wms.kim/site/user/amis/amis-engine/46</code> 当前 WMS 司机端
          整理。页面与弹窗分别输出为独立 HTML，使用本地 Vue 3、Ant Design Vue 和 TOS 设计变量，
          不连接业务接口。</p>
      </div>
      <div class="index-stat"><span>{len(PAGES)} 个业务页面</span><span>{len(MODALS)} 个弹窗页面</span><span>可直接双击打开</span></div>
    </section>
    <section class="index-section">
      <h2>业务页面</h2>
      <div class="index-grid">{page_cards}</div>
    </section>
    <section class="index-section">
      <h2>弹窗预览</h2>
      <div class="index-grid">{modal_cards}</div>
    </section>
  </main>
</body>
</html>
"""


def main() -> None:
    for page_key, label, file_name in PAGES:
        write_wrapper(
            ROOT / file_name,
            f"{label} - WMS 司机端",
            page_key,
        )
    for modal_key, label, page_key, file_name in MODALS:
        write_wrapper(
            ROOT / file_name,
            f"{label}弹窗 - WMS 司机端",
            page_key,
            modal_key,
        )
    (ROOT / "index.html").write_text(build_index(), encoding="utf-8")
    (ROOT / "README.md").write_text(
        "# KIM WMS 司机端 HTML 原型\n\n"
        "入口：打开 `index.html`。\n\n"
        f"- {len(PAGES)} 个独立业务页面。\n"
        f"- {len(MODALS)} 个独立弹窗页面。\n"
        "- 页面内按钮可打开对应交互弹窗。\n"
        "- 使用本地 Vue 3、Ant Design Vue 与 TailwindCSS 依赖，可直接通过 `file://` 打开。\n"
        "- 页面与弹窗均为静态演示，不连接 WMS 接口。\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
