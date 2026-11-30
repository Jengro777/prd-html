#!/usr/bin/env python3
"""Generate the static WMS HTML prototype from the captured left-menu tree."""

from __future__ import annotations

import hashlib
import html
import json
import math
import os
import re
import shutil
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
PLAN_PATH = Path(__file__).with_name("menu-plan.json")
CAPTURE_PATH = Path(__file__).with_name("page-captures.json")
PAGE_CAPTURES = (
    json.loads(CAPTURE_PATH.read_text(encoding="utf-8"))
    if CAPTURE_PATH.exists()
    else {}
)


BASE_CSS = r"""
:root{
  --primary:#42b7ae;--primary-hover:#339b94;--primary-bg:#e6f7f6;
  --canvas:#fafafa;--surface:#fff;--text:#333;--text-2:#666;--text-3:#999;
  --border:#e5e7eb;--border-soft:#f0f1f2;--success:#52c41a;--warning:#faad14;
  --danger:#f5222d;--nav:#172221;--nav-2:#22302f;--radius-card:12px;--radius-control:8px;
  --shadow:0 1px 2px rgba(16,24,40,.04);--sidebar:248px;
}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%;background:var(--canvas);color:var(--text);
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"PingFang SC","Microsoft YaHei",sans-serif}
body{font-size:14px}
button,input{font:inherit}
a{color:inherit}
.app-shell{display:flex;min-height:100vh}
.sidebar{position:fixed;inset:0 auto 0 0;z-index:40;display:flex;width:var(--sidebar);flex-direction:column;
  background:var(--nav);color:#dfe8e7;border-right:1px solid #101917}
.brand{display:flex;align-items:center;gap:11px;height:64px;padding:0 18px;border-bottom:1px solid rgba(255,255,255,.08)}
.brand-mark{display:flex;width:34px;height:34px;align-items:center;justify-content:center;border-radius:9px;
  background:var(--primary);color:#fff;font-weight:700;letter-spacing:-1px}
.brand-copy strong{display:block;color:#fff;font-size:15px;letter-spacing:.2px}
.brand-copy span{display:block;margin-top:2px;color:#8fa3a0;font-size:11px}
.nav-search{padding:12px 12px 8px}
.nav-search input{width:100%;height:34px;padding:0 11px;border:1px solid rgba(255,255,255,.12);
  border-radius:8px;outline:0;background:rgba(255,255,255,.06);color:#fff}
.nav-search input::placeholder{color:#80918f}
.nav-search input:focus{border-color:var(--primary);box-shadow:0 0 0 2px rgba(66,183,174,.14)}
.nav-scroll{flex:1;overflow:auto;padding:2px 9px 18px;scrollbar-width:thin;scrollbar-color:#4c5c5a transparent}
.nav-link{display:flex;height:32px;align-items:center;gap:8px;padding:0 10px;border-radius:6px;
  color:#c6d2d0;text-decoration:none;font-size:13px;white-space:nowrap}
.nav-link:hover{background:rgba(255,255,255,.07);color:#fff}
.nav-link.active{background:var(--primary);color:#fff;font-weight:600}
.nav-dot{width:5px;height:5px;flex:0 0 5px;border-radius:50%;background:#69807c}
.nav-link.active .nav-dot{background:#fff}
.nav-group{margin:2px 0}
.nav-group>summary{display:flex;height:34px;align-items:center;justify-content:space-between;gap:8px;
  padding:0 10px;border-radius:6px;color:#d3dddb;font-size:13px;font-weight:600;cursor:pointer;list-style:none}
.nav-group>summary::-webkit-details-marker{display:none}
.nav-group>summary:hover{background:rgba(255,255,255,.06);color:#fff}
.nav-group>summary::after{content:"⌄";color:#829390;font-size:13px;transition:transform .18s}
.nav-group[open]>summary::after{transform:rotate(180deg)}
.nav-group>summary .nav-count{margin-left:auto;color:#728481;font-size:10px;font-weight:500}
.nav-children{margin-left:10px;padding-left:8px;border-left:1px solid rgba(255,255,255,.09)}
.workspace{min-width:0;flex:1;margin-left:var(--sidebar)}
.topbar{position:sticky;top:0;z-index:30;display:flex;height:56px;align-items:center;justify-content:space-between;
  gap:16px;padding:0 20px;border-bottom:1px solid var(--border-soft);background:rgba(255,255,255,.96);
  backdrop-filter:blur(12px)}
.topbar-left,.topbar-right,.breadcrumb{display:flex;align-items:center}
.topbar-left{min-width:0;gap:12px}.topbar-right{gap:18px}
.menu-toggle{display:none;width:34px;height:34px;border:1px solid var(--border);border-radius:8px;background:#fff;cursor:pointer}
.breadcrumb{gap:7px;color:var(--text-3);font-size:12px;white-space:nowrap;overflow:hidden}
.breadcrumb strong{color:var(--text);font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis}
.top-context{color:var(--text-2);font-size:12px}.top-context strong{color:var(--text);font-weight:600}
.user-chip{display:flex;align-items:center;gap:9px;color:var(--text-2);font-size:12px}
.avatar{display:flex;width:30px;height:30px;align-items:center;justify-content:center;border-radius:50%;
  background:var(--primary-bg);color:var(--primary);font-weight:700}
.main{padding:8px}
.page{min-height:calc(100vh - 72px);padding:20px;border:1px solid var(--border-soft);border-radius:8px;
  background:var(--surface);box-shadow:var(--shadow)}
.page-head{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;padding-bottom:16px;
  border-bottom:1px solid var(--border-soft)}
.title-row{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.page-head h1{margin:0;color:#1f2937;font-size:20px;font-weight:650;line-height:1.4}
.page-head p{margin:5px 0 0;color:var(--text-3);font-size:12px;line-height:1.6}
.actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.prototype-tag{display:inline-flex;height:22px;align-items:center;padding:0 8px;border-radius:4px;
  background:var(--primary-bg);color:var(--primary);font-size:11px;font-weight:600}
.source-route{color:#aaa;font-size:11px;font-family:monospace;word-break:break-all}
.hero-strip{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:16px;padding:14px 16px;
  border:1px solid #dcefed;border-radius:10px;background:#f6fbfb}
.hero-strip strong{font-size:14px}.hero-strip span{color:var(--text-2);font-size:12px}
.metric-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;margin-top:18px;
  border:1px solid var(--border-soft);border-radius:10px;overflow:hidden;background:var(--border-soft)}
.metric{padding:16px 18px;background:#fff}.metric:first-child{border-radius:10px 0 0 10px}
.metric-label{color:var(--text-3);font-size:12px}.metric-value{margin-top:6px;color:#1f2937;font-size:24px;font-weight:650;line-height:1.2}
.metric-foot{margin-top:6px;color:var(--text-3);font-size:11px}.up{color:var(--success)}.warn{color:var(--warning)}
.section{padding:18px 0;border-bottom:1px solid var(--border-soft)}.section:last-child{border-bottom:0;padding-bottom:0}
.section-head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:14px}
.section-head h2{margin:0;color:#1f2937;font-size:15px;font-weight:650}.section-head p{margin:4px 0 0;color:var(--text-3);font-size:12px}
.filter-grid{display:grid;grid-template-columns:minmax(240px,1.6fr) repeat(3,minmax(150px,.7fr)) auto;gap:12px;align-items:end}
.field label{display:block;margin-bottom:6px;color:var(--text-2);font-size:12px}
.field .ant-input,.field .ant-input-affix-wrapper,.field .ant-select-selector,.field .ant-picker{width:100%}
.table-wrap{overflow:auto;border:1px solid var(--border-soft);border-radius:9px}
.data-table{width:100%;min-width:920px;border-collapse:collapse;table-layout:fixed}
.data-table th{padding:11px 14px;border-bottom:1px solid var(--border-soft);background:#fafafa;
  color:var(--text-2);font-size:12px;font-weight:500;text-align:left;white-space:nowrap}
.data-table td{padding:12px 14px;border-bottom:1px solid #f5f5f5;color:var(--text);font-size:13px;
  vertical-align:middle;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.data-table tbody tr:last-child td{border-bottom:0}.data-table tbody tr:hover td{background:#fafafa}
.data-table .code{color:var(--primary);font-weight:600;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.text-right{text-align:right!important}.status{display:inline-flex;height:22px;align-items:center;padding:0 8px;border-radius:4px;
  font-size:11px;font-weight:600;white-space:nowrap}
.status-success{background:#f0faf0;color:var(--success)}.status-warning{background:#fff7e6;color:var(--warning)}
.status-processing{background:var(--primary-bg);color:var(--primary)}.status-default{background:#f5f5f5;color:var(--text-2)}
.status-error{background:#fff1f0;color:var(--danger)}
.table-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;color:var(--text-3);font-size:12px}
.split{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(280px,.8fr);gap:18px;margin-top:18px}
.panel{border:1px solid var(--border-soft);border-radius:10px;background:#fff;padding:16px}
.panel-title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.panel-title strong{font-size:14px}.panel-title span{color:var(--text-3);font-size:11px}
.chart{display:flex;height:240px;align-items:flex-end;gap:12px;padding:28px 10px 8px;
  border-bottom:1px solid var(--border-soft);background:linear-gradient(#fafafa 1px,transparent 1px) 0 0/100% 48px}
.bar{flex:1;min-width:12px;border-radius:5px 5px 0 0;background:linear-gradient(180deg,var(--primary),#87d5d0)}
.bar-label{position:relative;top:8px;color:var(--text-3);font-size:10px;text-align:center;transform:translateY(18px)}
.trend-line{width:100%;height:230px}.trend-line .grid{stroke:#eef1f1;stroke-width:1}.trend-line .line{fill:none;stroke:var(--primary);stroke-width:3}
.trend-line .area{fill:rgba(66,183,174,.10)}.trend-line .dot{fill:#fff;stroke:var(--primary);stroke-width:2.5}
.todo-list{display:flex;flex-direction:column;gap:1px;background:var(--border-soft);border-radius:8px;overflow:hidden}
.todo-item{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 13px;background:#fff}
.todo-item strong{display:block;font-size:13px}.todo-item small{display:block;margin-top:3px;color:var(--text-3)}
.quick-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:16px}
.quick-card{display:block;padding:14px;border:1px solid var(--border-soft);border-radius:9px;text-decoration:none;background:#fff}
.quick-card:hover{border-color:#c8e9e6;background:#fbfefe}.quick-card strong{display:block;font-size:13px}
.quick-card span{display:block;margin-top:5px;color:var(--text-3);font-size:11px}
.scan-layout{display:grid;grid-template-columns:minmax(320px,.8fr) minmax(0,1.2fr);gap:18px;margin-top:18px}
.scan-box{padding:20px;border:1px solid var(--border-soft);border-radius:10px;background:#fbfcfc}
.scan-box h2{margin:0 0 8px;font-size:16px}.scan-box p{margin:0 0 16px;color:var(--text-2);font-size:12px;line-height:1.7}
.scan-input-row{display:flex;gap:8px}.scan-input-row .ant-input-affix-wrapper{flex:1}
.scan-result{margin-top:16px;padding:14px;border:1px dashed #cfdedd;border-radius:8px;background:#fff}
.kv-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;border:1px solid var(--border-soft);border-radius:8px;overflow:hidden}
.kv{min-height:60px;padding:11px 13px;border-right:1px solid var(--border-soft);border-bottom:1px solid var(--border-soft);background:#fff}
.kv:nth-child(2n){border-right:0}.kv:nth-last-child(-n+2){border-bottom:0}
.kv label{display:block;color:var(--text-3);font-size:11px}.kv strong{display:block;margin-top:6px;font-size:13px;font-weight:500}
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 20px}
.form-help{margin-top:5px;color:var(--text-3);font-size:11px;line-height:1.5}
.config-layout{display:grid;grid-template-columns:250px minmax(0,1fr);gap:18px;margin-top:18px}
.config-nav{border:1px solid var(--border-soft);border-radius:10px;overflow:hidden}
.config-nav button{display:flex;width:100%;align-items:center;justify-content:space-between;padding:13px 14px;
  border:0;border-bottom:1px solid var(--border-soft);background:#fff;color:var(--text-2);cursor:pointer;text-align:left}
.config-nav button:last-child{border-bottom:0}.config-nav button.active{background:var(--primary-bg);color:var(--primary);font-weight:600}
.config-body{padding:18px;border:1px solid var(--border-soft);border-radius:10px}
.notice{display:flex;align-items:flex-start;gap:10px;margin-top:16px;padding:11px 13px;border-radius:8px;
  background:#f7fbfb;color:var(--text-2);font-size:12px;line-height:1.6}
.notice::before{content:"i";display:flex;width:18px;height:18px;flex:0 0 18px;align-items:center;justify-content:center;
  border:1px solid var(--primary);border-radius:50%;color:var(--primary);font-size:11px;font-weight:700}
.catalog-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:18px}
.catalog-card{display:block;padding:16px;border:1px solid var(--border-soft);border-radius:10px;text-decoration:none;background:#fff}
.catalog-card:hover{border-color:#bfe7e3;box-shadow:0 4px 16px rgba(15,23,42,.04)}
.catalog-card h3{margin:0;font-size:14px}.catalog-card p{margin:7px 0 0;color:var(--text-3);font-size:12px;line-height:1.6}
.catalog-card span{display:inline-flex;margin-top:12px;color:var(--primary);font-size:12px}
.toast-hint{position:fixed;right:20px;bottom:20px;z-index:9999;padding:10px 14px;border-radius:8px;
  background:#263331;color:#fff;font-size:12px;opacity:0;transform:translateY(8px);transition:.18s;pointer-events:none}
.toast-hint.show{opacity:1;transform:none}
.home-greeting{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;margin-top:14px}
.home-greeting h2{margin:0;font-size:20px;font-weight:650;color:#1f2937}
.home-greeting p{margin:6px 0 0;color:var(--text-3);font-size:12px}
.home-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.home-controls .ant-select{min-width:150px}
.quick-actions{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:10px;margin-top:16px}
.quick-action{position:relative;display:flex;min-height:82px;flex-direction:column;align-items:center;justify-content:center;
  gap:7px;border:1px solid var(--border-soft);border-radius:9px;background:#fff;color:var(--text);
  text-decoration:none;font-size:12px;transition:.18s}
.quick-action:hover{border-color:#bfe7e3;background:#fbfefe;transform:translateY(-1px)}
.quick-action i{display:flex;width:26px;height:26px;align-items:center;justify-content:center;border-radius:7px;
  background:var(--primary-bg);color:var(--primary);font-style:normal;font-weight:700}
.quick-action b{position:absolute;top:-6px;right:8px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;
  background:var(--danger);color:#fff;font-size:10px;line-height:18px;text-align:center}
.alert-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:12px}
.alert-card{padding:14px 16px;border:1px solid var(--border-soft);border-radius:10px;background:#fff}
.alert-card-head{display:flex;align-items:center;gap:9px;color:var(--text-2);font-size:12px}
.alert-card-head i{display:flex;width:24px;height:24px;align-items:center;justify-content:center;border-radius:7px;
  background:#fff1f0;color:var(--danger);font-style:normal;font-weight:700}
.alert-card strong{display:block;margin-top:10px;font-size:22px;line-height:1.1}
.alert-card p{margin:7px 0 0;color:var(--text-3);font-size:11px}
.kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:12px}
.kpi-card{position:relative;min-height:118px;padding:16px;border:1px solid var(--border-soft);border-radius:10px;background:#fff;overflow:hidden}
.kpi-card header{display:flex;align-items:center;justify-content:space-between;gap:10px;color:var(--text-2);font-size:12px}
.kpi-card header span{color:var(--success);font-size:11px}
.kpi-card strong{display:block;margin-top:14px;font-size:26px;line-height:1.1}.kpi-card strong small{margin-left:3px;font-size:11px;color:var(--text-3);font-weight:400}
.kpi-card p{margin:8px 0 0;color:var(--text-3);font-size:11px}
.kpi-spark{position:absolute;right:14px;bottom:13px;width:110px;height:42px}
.home-split{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(300px,.75fr);gap:14px;margin-top:14px}
.home-panel{padding:16px;border:1px solid var(--border-soft);border-radius:10px;background:#fff}
.home-panel-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.home-panel-head h3{margin:0;font-size:14px}.home-panel-head p{margin:4px 0 0;color:var(--text-3);font-size:11px}
.legend{display:flex;align-items:center;gap:12px;color:var(--text-2);font-size:11px}
.legend i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;background:var(--primary)}
.legend .inbound i{background:#58cba8}.legend .outbound i{background:#6f9ff7}
.health-body{display:grid;grid-template-columns:132px minmax(0,1fr);gap:14px;align-items:center}
.donut{position:relative;width:116px;height:116px;border-radius:50%;background:conic-gradient(var(--primary) 0 7%,#ffbb55 7% 7.4%,#a8b3c2 7.4% 100%)}
.donut::after{position:absolute;inset:22px;border-radius:50%;background:#fff;content:""}
.donut strong{position:absolute;inset:0;z-index:1;display:flex;align-items:center;justify-content:center;font-size:20px}
.health-legend{display:flex;flex-direction:column;gap:14px}.health-legend div{display:flex;justify-content:space-between;gap:10px;color:var(--text-2);font-size:12px}
.health-legend i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:7px;background:var(--primary)}
.health-list{display:flex;flex-direction:column;gap:8px;margin-top:14px}.health-row{display:flex;align-items:center;justify-content:space-between;
  gap:12px;padding:10px 12px;border-radius:8px;background:#fafbfb}.health-row strong{font-size:12px}.health-row small{display:block;margin-top:3px;color:var(--text-3);font-size:10px}
.health-row span{color:var(--text-3);font-size:10px}
.todo-tabs{display:flex;gap:8px;flex-wrap:wrap}.todo-tabs span{display:inline-flex;height:26px;align-items:center;padding:0 10px;border-radius:5px;background:#f5f7f7;color:var(--text-2);font-size:11px}
.todo-tabs span:first-child{background:var(--primary-bg);color:var(--primary);font-weight:600}
.todo-table{width:100%;min-width:720px;border-collapse:collapse}.todo-table th{padding:10px 8px;color:var(--text-3);font-size:11px;font-weight:500;text-align:left;border-bottom:1px solid var(--border-soft)}
.todo-table td{padding:11px 8px;border-bottom:1px solid #f5f5f5;font-size:12px;vertical-align:middle}.todo-table small{display:block;margin-top:3px;color:var(--text-3);font-size:10px}
.priority{display:inline-flex;align-items:center;gap:6px}.priority::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--danger)}
.priority.high::before{background:var(--warning)}
.progress-list{display:flex;flex-direction:column;gap:16px}.progress-item header{display:flex;justify-content:space-between;gap:12px;color:var(--text-2);font-size:12px}
.progress-track{height:6px;margin-top:8px;border-radius:3px;background:#edf1f2;overflow:hidden}
.progress-track span{display:block;height:100%;border-radius:3px;background:var(--success)}
.announcement-list{display:flex;flex-direction:column;gap:10px;margin-top:15px}.announcement-item{display:flex;gap:10px;padding-top:10px;border-top:1px solid var(--border-soft)}
.announcement-icon{display:flex;width:28px;height:28px;flex:0 0 28px;align-items:center;justify-content:center;border-radius:7px;background:#f3f6fb;color:#6484c8;font-size:11px}
.announcement-item strong{display:block;font-size:11px;color:var(--text-2);font-weight:500}.announcement-item small{display:block;margin-top:3px;color:var(--text-3);font-size:10px}
.customer-table{width:100%;min-width:760px;border-collapse:collapse}.customer-table th{padding:10px;border-bottom:1px solid var(--border-soft);color:var(--text-3);font-size:11px;font-weight:500;text-align:left}
.customer-table td{padding:12px 10px;border-bottom:1px solid #f5f5f5;font-size:12px}.customer-name{display:flex;align-items:center;gap:9px}
.customer-avatar{display:flex;width:28px;height:28px;align-items:center;justify-content:center;border-radius:6px;background:#eef6ff;color:#5b8ee5;font-size:10px}
.customer-table .ant-progress{width:80px}
.rule-toolbar{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:16px;padding:0 0 14px;border-bottom:1px solid var(--border-soft)}
.rule-toolbar .left,.rule-toolbar .right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rule-toolbar .search{width:260px}
.rule-grid{display:grid;grid-template-columns:repeat(3,minmax(280px,1fr));gap:16px;margin-top:16px}
.rule-card{min-width:0;border:1px solid #dce5f5;border-radius:8px;background:#fff;overflow:hidden}
.rule-card-head{padding:18px 20px 14px;background:linear-gradient(110deg,#eef1ff 0%,#fff 100%)}
.rule-card-title{display:flex;align-items:flex-start;gap:12px}
.rule-avatar{display:flex;width:44px;height:44px;flex:0 0 44px;align-items:center;justify-content:center;border-radius:50%;
  background:#3f7cf4;color:#fff;font-size:14px;font-weight:600}
.rule-card-title h3{margin:0;color:#3d78ef;font-size:15px;font-weight:650;line-height:1.35}
.rule-card-title .status{margin-top:8px}
.rule-check{width:16px;height:16px;margin-left:auto;border:1px solid #bfc7d2;border-radius:3px;background:#fff}
.rule-section{margin:10px 12px;padding:14px 16px;border-radius:6px;background:#f7f9ff}
.rule-section h4{margin:0 0 10px;font-size:12px;color:#333}
.rule-section-title{margin-bottom:3px;color:#4285f4;font-size:12px}
.rule-meta{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 18px;color:var(--text-2);font-size:11px}
.rule-meta b{font-weight:400;color:var(--text)}
.rule-footer{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #e7edf8}
.rule-footer button{height:42px;border:0;border-right:1px solid #edf1f7;background:#fff;color:var(--text-2);cursor:pointer}
.rule-footer button:last-child{border-right:0}.rule-footer button:hover{background:#f8fbff;color:#3d78ef}
.rule-pager{display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid var(--border-soft);color:var(--text-3);font-size:11px}
.rule-editor-tabs{display:flex;gap:18px;margin-bottom:16px;border-bottom:1px solid var(--border-soft);color:var(--text-2);font-size:12px}
.rule-editor-tabs strong{padding:0 4px 10px;border-bottom:2px solid var(--primary);color:var(--primary)}
.rule-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:18px}
.rule-condition{border-top:1px solid var(--border-soft);padding-top:14px;margin-top:14px}
.rule-condition h4{margin:0 0 10px;font-size:13px}.condition-line{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.compound{display:flex;width:24px;height:24px;align-items:center;justify-content:center;border-radius:40%;background:#7aa8ff;color:#fff;font-size:10px;font-weight:600}
.action-row{display:grid;grid-template-columns:100px 90px minmax(0,1fr) 28px;gap:8px;align-items:center}
.tag-list{display:flex;flex-wrap:wrap;gap:5px;border:1px solid var(--border);border-radius:7px;min-height:32px;padding:4px 7px}
.tag-list span{display:inline-flex;align-items:center;padding:2px 7px;border-radius:3px;background:#f5f5f5;color:var(--text-2);font-size:11px}
.rule-readonly{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:16px;padding:13px;border-radius:6px;background:#f8f9fb}
.rule-readonly label{display:block;color:var(--text-3);font-size:11px}.rule-readonly b{display:block;margin-top:4px;color:var(--text-2);font-weight:400}
.task-code{color:var(--primary);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:600;text-decoration:none}
.task-code:hover{text-decoration:underline}
.task-editor{display:grid;grid-template-columns:minmax(0,1fr) 250px;min-height:560px}
.task-editor-main{padding:2px 22px 70px 0;border-right:1px solid var(--border-soft)}
.task-editor-main h3,.task-editor-side h3{margin:0;font-size:14px;font-weight:650}
.task-editor-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px 20px;margin-top:18px}
.task-editor-grid .span-2{grid-column:span 2}.task-editor-grid .span-4{grid-column:1/-1}
.task-label{display:block;margin-bottom:7px;color:var(--text-2);font-size:12px}.task-label em{color:var(--danger);font-style:normal}
.task-editor-main textarea{min-height:72px;resize:vertical}
.task-editor-actions{display:flex;justify-content:center;gap:10px;margin-top:28px}
.task-editor-side{padding-left:20px}.task-editor-side section{padding:13px 0;border-bottom:1px solid var(--border-soft)}
.task-editor-side h4{margin:0 0 10px;color:var(--text-2);font-size:12px;font-weight:600}
.task-property{display:flex;align-items:center;justify-content:space-between;color:var(--text-2);font-size:12px}
.task-switch{position:relative;display:inline-flex;width:34px;height:18px;border-radius:10px;background:var(--primary)}
.task-switch::after{position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#fff;content:""}
.task-info{display:flex;flex-direction:column;gap:10px;color:var(--text-2);font-size:12px}
.task-info div{display:flex;justify-content:space-between;gap:10px}.task-info span{color:var(--text-3)}
.task-upload{margin-top:8px;padding:12px;border:1px dashed #d9dee8;border-radius:8px;background:#fbfcfd;text-align:center;color:var(--text-3);font-size:11px}
.task-upload button{margin:0 0 6px;border:0;background:none;color:#3d78ef;cursor:pointer}
.task-comment{display:flex;justify-content:space-between;align-items:center;color:var(--text-3);font-size:11px;margin-top:14px}
.task-comment button{width:22px;height:22px;border:0;background:none;color:#3d78ef;font-size:18px;cursor:pointer}
.ant-btn,.ant-input,.ant-input-affix-wrapper,.ant-select-selector,.ant-picker,.ant-input-number{border-radius:8px!important}
.ant-btn-primary{box-shadow:none!important}.ant-modal-content,.ant-drawer-content{border-radius:12px!important}
@media(max-width:1100px){
  .metric-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.quick-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .filter-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.catalog-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .split{grid-template-columns:1fr}.scan-layout{grid-template-columns:1fr}
  .quick-actions{grid-template-columns:repeat(4,minmax(0,1fr))}.alert-grid,.kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .home-split{grid-template-columns:1fr}
  .health-body{grid-template-columns:150px minmax(0,1fr)}
  .rule-grid{grid-template-columns:repeat(2,minmax(280px,1fr))}.rule-form{grid-template-columns:repeat(2,minmax(0,1fr))}
  .task-editor{grid-template-columns:1fr}.task-editor-main{border-right:0;padding-right:0}.task-editor-side{padding-left:0;border-top:1px solid var(--border-soft);margin-top:16px}
  .task-editor-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:820px){
  .sidebar{transform:translateX(-100%);transition:transform .2s}.sidebar.open{transform:none}
  .workspace{margin-left:0}.menu-toggle{display:block}.user-chip span{display:none}.top-context{display:none}
  .page{padding:16px}.page-head{display:block}.page-head .actions{margin-top:12px;justify-content:flex-start}
  .filter-grid{grid-template-columns:1fr}.form-grid,.config-layout{grid-template-columns:1fr}
  .kv-grid{grid-template-columns:1fr}.kv{border-right:0}.kv:nth-last-child(-n+2){border-bottom:1px solid var(--border-soft)}.kv:last-child{border-bottom:0}
  .home-greeting{display:block}.home-controls{margin-top:12px}.quick-actions{grid-template-columns:repeat(3,minmax(0,1fr))}
  .rule-grid,.rule-form{grid-template-columns:1fr}.rule-toolbar{display:block}.rule-toolbar .right{margin-top:10px}.rule-toolbar .search{width:100%}
  .task-editor-grid{grid-template-columns:1fr}.task-editor-grid .span-2{grid-column:span 1}
}
@media(max-width:560px){
  .topbar{padding:0 12px}.main{padding:6px}.page{margin:0;border-radius:6px}
  .metric-grid,.quick-grid,.catalog-grid,.alert-grid,.kpi-grid{grid-template-columns:1fr}.metric:first-child{border-radius:10px 10px 0 0}
  .quick-actions{grid-template-columns:repeat(2,minmax(0,1fr))}.health-body{grid-template-columns:1fr}
  .page-head h1{font-size:18px}.actions .ant-btn{padding-inline:10px}.table-footer{display:block}.table-footer .ant-pagination{margin-top:10px}
}
"""


FORMAT = """<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>@@TITLE@@ - WMS 仓配一体化系统</title>
  <script src="@@VENDOR@@/vue.global.prod.js"></script>
  <script src="@@VENDOR@@/dayjs/dayjs.min.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/advancedFormat.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/customParseFormat.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/localeData.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/quarterOfYear.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/weekOfYear.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/weekYear.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/weekday.js"></script>
  <script src="@@VENDOR@@/antd.min.js"></script>
  <link rel="stylesheet" href="@@VENDOR@@/reset.css">
  <script src="@@VENDOR@@/tailwindcss.js"></script>
  <style>@@CSS@@</style>
</head>
<body>
<div id="app">
  <a-config-provider :theme="{ token: { colorPrimary: '#42b7ae', borderRadius: 8, colorLink: '#42b7ae' } }">
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <div class="brand">
          <div class="brand-mark">W</div>
          <div class="brand-copy"><strong>WMS 仓配一体</strong><span>静态原型 · 2026.11</span></div>
        </div>
        <div class="nav-search"><input id="menuSearch" type="search" placeholder="搜索菜单、页面" oninput="filterMenu(this.value)"></div>
        <div class="nav-scroll">@@NAV@@</div>
      </aside>
      <section class="workspace">
        <header class="topbar">
          <div class="topbar-left">
            <button class="menu-toggle" type="button" onclick="document.getElementById('sidebar').classList.toggle('open')">☰</button>
            <div class="breadcrumb"><span>@@TOP@@</span><span>/</span><span>@@PARENT@@</span><strong>@@TITLE@@</strong></div>
          </div>
          <div class="topbar-right">
            <div class="top-context"><strong>仓配一体化系统</strong> · 2-000000</div>
            <div class="user-chip"><span class="avatar">管</span><span>超级管理员</span></div>
          </div>
        </header>
        <main class="main"><section class="page">
          <div class="page-head">
            <div>
              <div class="title-row"><h1>@@TITLE@@</h1><span class="prototype-tag">静态数据原型</span></div>
              <p>@@DESCRIPTION@@</p>
              <div class="source-route">菜单层级：@@FULL_PATH@@ · 源路由：@@ROUTE@@</div>
            </div>
            <div class="actions">@@HEAD_ACTIONS@@</div>
          </div>
          @@BODY@@
        </section></main>
      </section>
    </div>
    <a-modal v-model:open="modalOpen" :title="modalTitle" width="720px" ok-text="保存原型" cancel-text="取消" @ok="submitMock">
      @@MODAL@@
    </a-modal>
    @@RULE_MODAL@@
    @@TASK_MODAL@@
    <a-drawer v-model:open="detailOpen" title="详情" width="520">
      <a-descriptions :column="1" bordered size="small">
        <a-descriptions-item v-for="item in detailItems" :key="item.label" :label="item.label">{{ item.value }}</a-descriptions-item>
      </a-descriptions>
      <div class="notice" style="margin-top:16px">此页面为静态原型，详情与操作状态仅用于交互展示。</div>
    </a-drawer>
    <div id="toast" class="toast-hint"></div>
  </a-config-provider>
</div>
<script>
const pageData = @@PAGE_DATA@@;
function filterMenu(query) {
  const q = String(query || '').trim().toLowerCase();
  document.querySelectorAll('.nav-link').forEach(link => {
    link.style.display = !q || link.dataset.label.includes(q) ? 'flex' : 'none';
  });
  document.querySelectorAll('.nav-group').forEach(group => {
    const hasVisible = [...group.querySelectorAll('.nav-link')].some(link => link.style.display !== 'none');
    group.style.display = hasVisible || !q ? '' : 'none';
    if (q) group.open = hasVisible;
  });
}
function showToast(text) {
  const toast = document.getElementById('toast');
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}
const app = Vue.createApp({
  setup() {
    const keyword = Vue.ref('');
    const modalOpen = Vue.ref(false);
    const ruleModalOpen = Vue.ref(false);
    const taskModalOpen = Vue.ref(false);
    const taskModalTitle = Vue.ref('');
    const taskRow = Vue.ref({});
    const detailOpen = Vue.ref(false);
    const modalTitle = Vue.ref(pageData.createTitle);
    const currentDetail = Vue.ref(pageData.rows[0]);
    const filteredRows = Vue.computed(() => pageData.rows.filter(row =>
      !keyword.value || Object.values(row).join(' ').toLowerCase().includes(keyword.value.toLowerCase())
    ));
    const detailItems = Vue.computed(() => pageData.detailLabels.map((label, index) => ({
      label,
      value: currentDetail.value['c' + (index + 1)] || currentDetail.value.status || '—'
    })));
    const modalRow = Vue.ref({});
    const openCreate = () => { modalRow.value = {}; modalTitle.value = pageData.createTitle; modalOpen.value = true; };
    const openEdit = row => { modalRow.value = row || {}; modalTitle.value = '编辑' + pageData.title; modalOpen.value = true; };
    const openDetail = row => { currentDetail.value = row; detailOpen.value = true; };
    const openRuleCreate = () => { ruleModalOpen.value = true; };
    const openRuleEdit = () => { ruleModalOpen.value = true; };
    const submitRule = () => { ruleModalOpen.value = false; showToast('规则配置已完成，未写入真实系统'); };
    const ruleVisible = name => !keyword.value || String(name).toLowerCase().includes(keyword.value.toLowerCase());
    const filteredTasks = Vue.computed(() => (pageData.taskRows || []).filter(row =>
      !keyword.value || Object.values(row).join(' ').toLowerCase().includes(keyword.value.toLowerCase())
    ));
    const openTask = row => {
      taskRow.value = row || {};
      taskModalTitle.value = pageData.title + (pageData.title === '入库任务' ? '容器 ' : ' ') + (row?.code || '');
      taskModalOpen.value = true;
    };
    const submitTask = () => { taskModalOpen.value = false; showToast('任务编辑已完成，未写入真实系统'); };
    const submitMock = () => { modalOpen.value = false; showToast('原型操作已完成，未写入真实系统'); };
    const runAction = text => showToast(text + '（静态原型）');
    return { pageData, keyword, modalOpen, ruleModalOpen, taskModalOpen, taskModalTitle, taskRow, detailOpen, modalTitle, modalRow, filteredRows, filteredTasks, detailItems, openCreate, openEdit, openDetail, openTask, openRuleCreate, openRuleEdit, submitRule, submitTask, ruleVisible, submitMock, runAction };
  }
});
const antdPlugin = window.antd && (window.antd.default || window.antd);
if (antdPlugin) app.use(antdPlugin);
const ui = window.antd || {};
const componentMap = {
  'a-config-provider':ui.ConfigProvider, 'a-button':ui.Button, 'a-input':ui.Input,
  'a-select':ui.Select, 'a-select-option':ui.SelectOption, 'a-date-picker':ui.DatePicker,
  'a-pagination':ui.Pagination, 'a-modal':ui.Modal, 'a-drawer':ui.Drawer,
  'a-descriptions':ui.Descriptions, 'a-descriptions-item':ui.DescriptionsItem,
  'a-form':ui.Form, 'a-form-item':ui.FormItem, 'a-input-number':ui.InputNumber,
  'a-textarea':ui.Textarea
};
Object.entries(componentMap).forEach(([name, component]) => {
  if (component) app.component(name, component);
});
app.mount('#app');
</script>
</body>
</html>
"""


CATALOG_FORMAT = """<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>@@TITLE@@ - WMS HTML 原型</title>
  <script src="@@VENDOR@@/vue.global.prod.js"></script>
  <script src="@@VENDOR@@/dayjs/dayjs.min.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/advancedFormat.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/customParseFormat.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/localeData.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/quarterOfYear.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/weekOfYear.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/weekYear.js"></script>
  <script src="@@VENDOR@@/dayjs/plugin/weekday.js"></script>
  <script src="@@VENDOR@@/antd.min.js"></script>
  <link rel="stylesheet" href="@@VENDOR@@/reset.css">
  <script src="@@VENDOR@@/tailwindcss.js"></script>
  <style>@@CSS@@</style>
</head>
<body>
<div id="app">
  <a-config-provider :theme="{ token: { colorPrimary: '#42b7ae', borderRadius: 8 } }">
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <div class="brand"><div class="brand-mark">W</div><div class="brand-copy"><strong>WMS 仓配一体</strong><span>静态原型 · @@COUNT@@ 个页面</span></div></div>
        <div class="nav-search"><input id="menuSearch" type="search" placeholder="搜索菜单、页面" oninput="filterMenu(this.value)"></div>
        <div class="nav-scroll">@@NAV@@</div>
      </aside>
      <section class="workspace">
        <header class="topbar">
          <div class="topbar-left"><button class="menu-toggle" type="button" onclick="document.getElementById('sidebar').classList.toggle('open')">☰</button>
            <div class="breadcrumb"><span>@@TOP@@</span><strong>@@TITLE@@</strong></div></div>
          <div class="topbar-right"><div class="top-context"><strong>仓配一体化系统</strong> · 2-000000</div><div class="user-chip"><span class="avatar">管</span><span>超级管理员</span></div></div>
        </header>
        <main class="main"><section class="page">
          <div class="page-head"><div><div class="title-row"><h1>@@TITLE@@</h1><span class="prototype-tag">目录导航</span></div>
            <p>同一个菜单节点下的页面已按真实目录层级生成，可继续逐级进入。</p></div>
            <div class="actions"><button class="ant-btn" onclick="history.back()">返回</button></div></div>
          <div class="catalog-grid">@@CARDS@@</div>
        </section></main>
      </section>
    </div>
  </a-config-provider>
</div>
<script>
function filterMenu(query) {
  const q = String(query || '').trim().toLowerCase();
  document.querySelectorAll('.nav-link').forEach(link => {
    link.style.display = !q || link.dataset.label.includes(q) ? 'flex' : 'none';
  });
  document.querySelectorAll('.nav-group').forEach(group => {
    const hasVisible = [...group.querySelectorAll('.nav-link')].some(link => link.style.display !== 'none');
    group.style.display = hasVisible || !q ? '' : 'none';
    if (q) group.open = hasVisible;
  });
}
const app = Vue.createApp({});
const antdPlugin = window.antd && (window.antd.default || window.antd);
if (antdPlugin) app.use(antdPlugin);
const ui = window.antd || {};
const componentMap = {'a-config-provider':ui.ConfigProvider};
Object.entries(componentMap).forEach(([name, component]) => {
  if (component) app.component(name, component);
});
app.mount('#app');
</script>
</body>
</html>
"""


def esc(value: Any) -> str:
    return html.escape(str(value), quote=True)


def leaves(nodes: list[dict[str, Any]]) -> list[dict[str, Any]]:
    result: list[dict[str, Any]] = []
    for node in nodes:
        if node["children"]:
            result.extend(leaves(node["children"]))
        else:
            result.append(node)
    return result


def all_nodes(nodes: list[dict[str, Any]]) -> list[dict[str, Any]]:
    result: list[dict[str, Any]] = []
    for node in nodes:
        result.append(node)
        result.extend(all_nodes(node["children"]))
    return result


def target_for(path: list[str]) -> Path:
    return ROOT.joinpath(*path, "index.html")


def href_for(target: Path, current_dir: Path) -> str:
    return os.path.relpath(target, current_dir).replace(os.sep, "/")


def vendor_for(current_dir: Path) -> str:
    return os.path.relpath(ROOT / "assets" / "vendor", current_dir).replace(os.sep, "/")


def is_ancestor_or_self(path: list[str], prefix: list[str]) -> bool:
    return path[: len(prefix)] == prefix


def nav_html(
    nodes: list[dict[str, Any]],
    current_path: list[str],
    current_dir: Path,
    depth: int = 0,
) -> str:
    parts: list[str] = []
    for node in nodes:
        path = node["path"]
        title = esc(node["title"])
        label = esc(node["title"].lower())
        if node["children"]:
            open_attr = " open" if is_ancestor_or_self(current_path, path) else ""
            child_count = len(node["children"])
            parts.append(
                f'<details class="nav-group"{open_attr}><summary><span>{title}</span>'
                f'<span class="nav-count">{child_count}</span></summary><div class="nav-children">'
            )
            parts.append(nav_html(node["children"], current_path, current_dir, depth + 1))
            parts.append("</div></details>")
        else:
            active = " active" if path == current_path else ""
            href = href_for(target_for(path), current_dir)
            parts.append(
                f'<a class="nav-link{active}" data-label="{label}" href="{esc(href)}">'
                f'<span class="nav-dot"></span><span>{title}</span></a>'
            )
    return "".join(parts)


def module_prefix(top: str) -> str:
    return {
        "大数据": "BIG",
        "入库": "IN",
        "出库": "OUT",
        "仓储": "STK",
        "任务": "TSK",
        "财务": "FIN",
        "规则设置": "RUL",
        "流程中心": "WF",
        "质检中心": "QC",
        "统计": "RPT",
        "接口": "API",
        "系统管理": "SYS",
    }.get(top, "WMS")


def page_kind(path: list[str]) -> str:
    title = path[-1]
    if len(path) == 1 and title == "首页":
        return "home"
    if path[0] == "规则设置":
        capture = PAGE_CAPTURES.get("/".join(path), {})
        if capture.get("ok") and not capture.get("tableHeaders"):
            return "rule"
    if path[0] == "任务":
        return "task"
    dashboard_words = (
        "大屏",
        "看板",
        "态势",
        "概览",
        "可视化",
        "分析",
        "周转率",
        "同比",
        "环比",
        "排名",
        "BI",
        "报表",
    )
    scan_words = (
        "扫描",
        "校验",
        "打包",
        "装箱",
        "组托",
        "配货",
        "下架",
        "上架",
        "回拣",
        "发货",
        "借出",
        "归还",
        "转移",
        "执行",
    )
    config_words = (
        "设置",
        "配置",
        "规则",
        "模板",
        "定义",
        "费率",
        "科目",
        "方案",
        "策略",
        "规范",
        "分类",
        "设计器",
        "绑定",
        "参数",
        "编码",
    )
    if any(word in title for word in dashboard_words):
        return "dashboard"
    if any(word in title for word in scan_words):
        return "scan"
    if any(word in title for word in config_words):
        return "config"
    return "list"


def page_entity(path: list[str]) -> dict[str, str]:
    title = path[-1]
    top = path[0]
    if top == "财务":
        return {
            "noun": "账单",
            "create": "新增财务单据",
            "code": "结算单号",
            "party": "往来单位",
            "amount": "金额",
            "dash": "本期应收",
        }
    if top == "质检中心":
        return {
            "noun": "质检记录",
            "create": "新增质检任务",
            "code": "质检单号",
            "party": "货主 / 供应商",
            "amount": "抽检数量",
            "dash": "今日质检",
        }
    if "用户" in title or "角色" in title or "部门" in title or "岗位" in title:
        return {
            "noun": "账号",
            "create": "新增账号",
            "code": "账号",
            "party": "所属部门",
            "amount": "角色数",
            "dash": "活跃账号",
        }
    if "商品" in title or "品牌" in title or "类别" in title:
        return {
            "noun": "商品",
            "create": "新增商品",
            "code": "商品编号",
            "party": "品牌 / 类别",
            "amount": "库存",
            "dash": "在库 SKU",
        }
    if top == "接口":
        return {
            "noun": "接口任务",
            "create": "新增接口任务",
            "code": "任务编号",
            "party": "目标平台",
            "amount": "同步条数",
            "dash": "同步成功率",
        }
    if top == "流程中心":
        return {
            "noun": "流程",
            "create": "发起流程",
            "code": "流程编号",
            "party": "发起人",
            "amount": "处理节点",
            "dash": "待办流程",
        }
    if top == "仓储":
        return {
            "noun": "库存单据",
            "create": "新增库存单据",
            "code": "单据编号",
            "party": "仓库 / 货位",
            "amount": "库存数量",
            "dash": "库存 SKU",
        }
    if top in ("入库", "出库", "任务"):
        return {
            "noun": "作业单据",
            "create": "新建作业单据",
            "code": "单据编号",
            "party": "仓库 / 货主",
            "amount": "作业数量",
            "dash": "今日任务",
        }
    return {
        "noun": "记录",
        "create": "新增记录",
        "code": "记录编号",
        "party": "业务对象",
        "amount": "数量",
        "dash": "今日处理",
    }


def fields_for(path: list[str]) -> tuple[list[str], list[str]]:
    title = path[-1]
    top = path[0]
    if top == "财务":
        columns = ["账单编号", "仓库名称", "货主名称", "账期", "应收金额", "状态", "创建时间"]
    elif "用户" in title or "角色" in title or "部门" in title or "岗位" in title:
        columns = ["账号", "姓名", "所属部门", "角色", "手机号", "状态", "创建时间"]
    elif "商品" in title or "品牌" in title or "类别" in title:
        columns = ["商品编号", "商品名称", "SKU", "品牌", "商品类别", "状态", "更新时间"]
    elif top == "接口":
        columns = ["任务编号", "接口名称", "目标平台", "最近执行", "同步条数", "状态", "创建时间"]
    elif top == "流程中心":
        columns = ["流程编号", "流程标题", "发起人", "当前节点", "处理人", "状态", "创建时间"]
    elif top in ("统计", "大数据"):
        columns = ["统计维度", "仓库", "货主", "业务数量", "环比", "状态", "统计日期"]
    elif top == "仓储":
        columns = ["单据编号", "仓库名称", "货位", "货主名称", "商品数量", "状态", "创建时间"]
    elif top == "规则设置":
        columns = ["规则编码", "规则名称", "适用仓库", "优先级", "更新时间", "状态", "创建人"]
    else:
        columns = ["单据编号", "业务类型", "仓库名称", "货主名称", "作业数量", "状态", "创建时间"]
    return columns, columns[:6]


def status_set(path: list[str]) -> list[str]:
    if page_kind(path) == "config" or path[0] == "规则设置":
        return ["启用", "启用", "停用", "草稿"]
    if path[0] == "财务":
        return ["待审核", "已审核", "已结算", "处理中"]
    return ["已完成", "处理中", "待处理", "已完成", "已取消"]


def status_class(status: str) -> str:
    if status in ("已完成", "启用", "已审核", "已结算", "正常"):
        return "status-success"
    if status in ("处理中", "进行中", "同步中", "审核中"):
        return "status-processing"
    if status in ("待处理", "待审核"):
        return "status-warning"
    if status in ("已取消", "异常", "停用"):
        return "status-default" if status == "停用" else "status-error"
    return "status-default"


def value_for_label(
    label: str,
    index: int,
    path: list[str],
    status: str,
    time_value: str,
) -> str:
    digest = hashlib.sha1(f"{'/'.join(path)}-{label}-{index}".encode()).hexdigest()
    number = 10 + int(digest[:4], 16) % 490
    amount = 580 + int(digest[4:8], 16) % 52000
    if any(key in label for key in ("状态", "结果")):
        return status
    if any(key in label for key in ("日期", "时间")):
        return time_value
    if any(key in label for key in ("手机", "电话")):
        return f"138****{1000 + index:04d}"
    if any(key in label.upper() for key in ("ID", "NO")):
        return f"{module_prefix(path[0])}{20261130000 + index}"
    if any(key in label for key in ("编号", "单号", "编码", "SKU")):
        return f"{module_prefix(path[0])}{20261130000 + index}"
    if "地址" in label:
        return ["赣州市章贡区仓储路 18 号", "深圳市龙岗区物流大道 66 号", "杭州市余杭区仓前街道 9 号"][index % 3]
    if "省市" in label:
        return ["江西省 / 赣州市", "广东省 / 深圳市", "浙江省 / 杭州市"][index % 3]
    if "仓库" in label:
        return ["华东一号仓", "物联网仓", "测试库", "WS01", "陕西仓"][index % 5]
    if "货主" in label:
        return ["诚信贸易", "测试货主", "赣州天兴贸易有限公司", "益海粮油"][index % 4]
    if "供应商" in label:
        return ["益海粮油", "默认供应商", "京东", "中国LY"][index % 4]
    if any(key in label for key in ("金额", "价格", "费用", "成本")):
        return f"¥{amount:,.2f}"
    if any(key in label for key in ("数量", "件数", "重量", "库存", "件")):
        return str(number)
    if any(key in label for key in ("创建人", "处理人", "负责人", "操作人", "经办人")):
        return ["超级管理员", "张敏", "李航", "测试用户01"][index % 4]
    if any(key in label for key in ("类型", "类别", "方式", "来源")):
        return ["常规业务", "预约入库", "出库订单", "库存调整"][index % 4]
    if "名称" in label or "商品" in label:
        return ["原味燕麦片", "高钙纯牛奶", "便携保温杯", "家用清洁套装"][index % 4]
    if "备注" in label or "说明" in label:
        return "静态原型演示数据"
    return ["常规", "默认", "已配置", "测试数据"][index % 4]


def rows_for(path: list[str], columns: list[str]) -> list[dict[str, str]]:
    title = path[-1]
    top = path[0]
    prefix = module_prefix(top)
    statuses = status_set(path)
    names = ["华东一号仓", "物联网仓", "测试库", "WS01", "陕西仓"]
    parties = ["诚信贸易", "测试货主", "赣州天兴贸易有限公司", "益海粮油", "默认货主"]
    products = [
        ("P-100238", "原味燕麦片", "SKU-88012", "惠宜", "食品"),
        ("P-100412", "高钙纯牛奶", "SKU-90341", "伊利", "乳品"),
        ("P-100530", "家用清洁套装", "SKU-72118", "洁云", "日用百货"),
        ("P-100771", "便携保温杯", "SKU-60231", "富光", "家居"),
    ]
    rows: list[dict[str, str]] = []
    now = datetime(2026, 11, 30, 9, 30)
    for index in range(1, 16):
        digest = hashlib.sha1(f"{title}-{index}".encode()).hexdigest()
        status = statuses[int(digest[:2], 16) % len(statuses)]
        stamp = (now - timedelta(hours=index * 7 + int(digest[2:4], 16) % 10)).strftime(
            "%Y-%m-%d %H:%M"
        )
        qty = 12 + int(digest[4:8], 16) % 480
        amount = 580 + int(digest[8:12], 16) % 52000
        record = {
            "id": f"{prefix}-{digest[:8].upper()}",
            "c1": f"{prefix}{20261130000 + index}",
            "c2": "常规业务" if top != "规则设置" else "仓库规则",
            "c3": names[index % len(names)],
            "c4": parties[index % len(parties)],
            "c5": str(qty),
            "c6": status,
            "c7": stamp,
            "status": status,
            "statusClass": status_class(status),
            "time": stamp,
        }
        if top == "财务":
            record["c1"] = f"FIN2026113{index:04d}"
            record["c5"] = f"¥{amount:,.2f}"
            record["c6"] = status
        elif "用户" in title or "角色" in title or "部门" in title or "岗位" in title:
            record["c1"] = ["admin", "wms_op_01", "qa_lead", "inbound_02"][index % 4]
            record["c2"] = ["超级管理员", "仓库主管", "质检专员", "收货员"][index % 4]
            record["c3"] = ["仓储运营部", "华东仓", "质量管理部", "入库组"][index % 4]
            record["c4"] = ["管理员", "仓管员", "质检员", "作业员"][index % 4]
            record["c5"] = f"138****{1000 + index}"
        elif "商品" in title or "品牌" in title or "类别" in title:
            product = products[index % len(products)]
            record["c1"], record["c2"], record["c3"], record["c4"], record["c5"] = product
        elif top == "接口":
            record["c1"] = f"API{20261130000 + index}"
            record["c2"] = ["订单同步", "库存回传", "物流轨迹", "商品档案同步"][index % 4]
            record["c3"] = ["金蝶云", "旺店通", "快递鸟", "内部 OMS"][index % 4]
            record["c4"] = stamp
            record["c5"] = str(qty)
        elif top == "流程中心":
            record["c1"] = f"WF{20261130000 + index}"
            record["c2"] = ["入库异常审批", "库存调整申请", "费用报销审批", "质检复核"][index % 4]
            record["c3"] = ["张敏", "李航", "王辰", "赵琳"][index % 4]
            record["c4"] = ["仓库主管", "财务复核", "质量负责人", "完成"][index % 4]
            record["c5"] = ["陈洁", "周敏", "刘洋", "—"][index % 4]
        elif top == "仓储":
            record["c1"] = f"STK{20261130000 + index}"
            record["c3"] = ["A-01-02-03", "B-02-06-01", "C-08-01-04", "D-03-03-02"][
                index % 4
            ]
            record["c5"] = str(qty)
        elif top == "规则设置":
            record["c1"] = f"RULE-{digest[:6].upper()}"
            record["c2"] = title
            record["c3"] = names[index % len(names)]
            record["c4"] = str((index % 5) + 1)
            record["c5"] = stamp
            record["c6"] = status
            record["c7"] = ["管理员", "张敏", "李航"][index % 3]
        else:
            record["c1"] = f"{prefix}{20261130000 + index}"
            record["c2"] = ["入库计划", "出库订单", "库存调整", "补货任务"][index % 4]
            record["c4"] = parties[index % len(parties)]
            record["c5"] = str(qty)
        rows.append(record)
    return rows


def task_rows_for(
    path: list[str],
    capture: dict[str, Any],
    fallback_rows: list[dict[str, str]],
) -> list[dict[str, str]]:
    title = path[-1]
    prefix = {
        "入库任务": "ZZ",
        "上架任务": "SJ",
        "拣货任务": "BC",
        "配货任务": "BC",
        "出库任务": "SO",
        "补货任务": "RP",
        "盘点任务": "SC",
    }.get(title, "TASK")
    records: list[dict[str, str]] = []
    for index, raw in enumerate(capture.get("tableRows", []), 1):
        if not isinstance(raw, list):
            continue
        cells = [html.unescape(str(cell)).strip() for cell in raw if str(cell).strip()]
        blob = " ".join(cells)
        code = ""
        patterns = (
            r"(?:容器编号|上架单号|波次单号|出库编号|补货单号|盘点单号|任务编号)\s*[：:]?\s*([A-Z]{1,6}\d{5,})",
            r"\b([A-Z]{1,6}\d{5,})\b",
        )
        for pattern in patterns:
            match = re.search(pattern, blob)
            if match:
                code = match.group(1)
                break
        if not code:
            match = re.search(r"[A-Z]{1,6}\d{5,}", blob)
            code = match.group(0) if match else f"{prefix}{20261130000 + index}"
        status_match = re.search(
            r"(待上架|拣货中|待拣货|配货中|已完成|审核成功|新建|可用|停用|执行中|待处理)",
            blob,
        )
        status = status_match.group(1) if status_match else "待处理"
        if title == "入库任务":
            status = "可用"
        warehouse_match = re.search(r"(?:仓库名称|仓库)[：:]\s*([^\s]+)", blob)
        if warehouse_match:
            warehouse = warehouse_match.group(1)
        elif len(cells) > 2:
            warehouse = cells[2] if title == "入库任务" else cells[0]
        else:
            warehouse = "物联网仓"
        owner_match = re.search(r"货主(?:名称)?[：:]\s*([^\s]+)", blob)
        owner = owner_match.group(1) if owner_match else "诚信贸易"
        date_match = re.search(r"20\d{2}-\d{2}-\d{2}(?:\s+\d{2}:\d{2}(?::\d{2})?)?", blob)
        created = date_match.group(0) if date_match else "2026-11-30 11:13:04"
        summary = " · ".join(cells[:3])[:120]
        headers = capture.get("tableHeaders", [])
        fields = [
            {"label": str(label), "value": str(value) or "—"}
            for label, value in zip(headers, cells)
        ]
        if title == "入库任务":
            fields = [
                {"label": "仓库名称", "value": cells[1] if len(cells) > 1 else warehouse},
                {"label": "容器编码", "value": code},
                {"label": "容器类型", "value": cells[2] if len(cells) > 2 else "周转箱"},
                {"label": "容器规格", "value": cells[3] if len(cells) > 3 else "20*20*20"},
                {"label": "容器名称", "value": cells[4] if len(cells) > 4 else "—"},
                {"label": "单位重量", "value": cells[5] if len(cells) > 5 else "—"},
                {"label": "单位体积", "value": cells[6] if len(cells) > 6 else "—"},
                {"label": "备注", "value": cells[7] if len(cells) > 7 else "—"},
            ]
        records.append(
            {
                "id": f"TASK-{index}",
                "code": code,
                "status": status,
                "statusClass": status_class(status),
                "warehouse": warehouse,
                "owner": owner,
                "summary": summary or f"{title}任务记录",
                "time": created,
                "fields": fields[:8],
            }
        )
    if not records:
        for index, row in enumerate(fallback_rows[:12], 1):
            records.append(
                {
                    "id": f"TASK-{index}",
                    "code": f"{prefix}{20261130000 + index}",
                    "status": row["status"],
                    "statusClass": row["statusClass"],
                    "warehouse": row.get("c3", "物联网仓"),
                    "owner": row.get("c4", "诚信贸易"),
                    "summary": f"{title}任务记录 · {row.get('c2', '常规业务')}",
                    "time": row["time"],
                    "fields": [
                        {"label": label, "value": row.get(f"c{index + 1}", "—")}
                        for index, label in enumerate(
                            ["单号", "状态", "仓库", "货主", "数量", "摘要", "时间"]
                        )
                    ],
                }
            )
    return records[:15]


def page_data(path: list[str], columns: list[str]) -> dict[str, Any]:
    entity = page_entity(path)
    rows = rows_for(path, columns)
    capture = PAGE_CAPTURES.get("/".join(path), {})
    headers = [str(value).strip() for value in capture.get("tableHeaders", []) if str(value).strip()]
    raw_rows = capture.get("tableRows", [])
    date_header = headers[:3] == ["日", "一", "二"]
    captured_columns: list[str] = []
    captured_rows: list[dict[str, str]] = []
    if capture.get("ok") and len(headers) >= 4 and raw_rows and not date_header:
        status_index = next(
            (index for index, label in enumerate(headers) if "状态" in label),
            None,
        )
        excluded = {status_index, len(headers) - 1}
        data_indexes = [
            index
            for index in range(len(headers))
            if index not in excluded and "操作" not in headers[index]
        ]
        selected = data_indexes[:5]
        if len(selected) < 6:
            selected.extend(
                index
                for index in range(len(headers))
                if index not in selected and "操作" not in headers[index]
            )
        selected = selected[:5]
        captured_columns = [headers[index] for index in selected[:5]] + [
            headers[status_index] if status_index is not None and status_index < len(headers) else "状态"
        ]
        for row_index, row in enumerate(raw_rows[:15], 1):
            if not isinstance(row, list) or len(row) <= max(selected[:5], default=0):
                continue
            if len(row) == 1 and row[0] in ("暂无数据", "无数据"):
                continue
            status = (
                row[status_index]
                if status_index is not None and status_index < len(row) and row[status_index]
                else "正常"
            )
            time_value = next(
                (
                    row[index]
                    for index, label in enumerate(headers)
                    if index < len(row) and any(key in label for key in ("时间", "日期"))
                ),
                rows[min(row_index - 1, len(rows) - 1)]["time"],
            )
            record = {
                "id": f"CAP-{row_index}-{hashlib.sha1(str(row).encode()).hexdigest()[:6]}",
                "status": status,
                "statusClass": status_class(status),
                "time": time_value or "—",
            }
            for item_index, source_index in enumerate(selected[:5], 1):
                record[f"c{item_index}"] = row[source_index] or "—"
            record["c6"] = status
            record["c7"] = record["time"]
            captured_rows.append(record)
        if captured_rows:
            rows = captured_rows
        elif captured_columns:
            semantic_rows: list[dict[str, str]] = []
            semantic_statuses = status_set(path)
            for row_index in range(1, 16):
                status = semantic_statuses[row_index % len(semantic_statuses)]
                stamp = (
                    datetime(2026, 11, 30, 10, 30)
                    - timedelta(hours=row_index * 5)
                ).strftime("%Y-%m-%d %H:%M")
                record = {
                    "id": f"SEM-{row_index}-{hashlib.sha1(f'{path}-{row_index}'.encode()).hexdigest()[:6]}",
                    "status": status,
                    "statusClass": status_class(status),
                    "time": stamp,
                    "c6": status,
                    "c7": stamp,
                }
                for display_index, source_index in enumerate(selected[:5], 1):
                    record[f"c{display_index}"] = value_for_label(
                        headers[source_index],
                        row_index,
                        path,
                        status,
                        stamp,
                    )
                semantic_rows.append(record)
            rows = semantic_rows
        if captured_columns:
            columns = captured_columns
    task_rows = task_rows_for(path, capture, rows) if path[0] == "任务" else []
    return {
        "title": path[-1],
        "kind": page_kind(path),
        "columns": columns,
        "detailLabels": columns[:7],
        "rows": rows,
        "taskRows": task_rows,
        "createTitle": entity["create"],
        "entity": entity,
        "captured": bool(capture.get("ok") and captured_columns),
    }


def metric_cards(path: list[str], entity: dict[str, str]) -> str:
    title = path[-1]
    values = [
        (entity["dash"], f"{128 + len(title) * 3}", "较昨日"),
        ("待处理", f"{8 + len(path) * 2}", "需要关注"),
        ("今日完成", f"{56 + len(title)}", "按时完成 96%"),
        ("异常记录", "3", "已分配处理"),
    ]
    return '<div class="metric-grid">' + "".join(
        f'<div class="metric"><div class="metric-label">{esc(label)}</div>'
        f'<div class="metric-value">{esc(value)}</div><div class="metric-foot">{esc(note)}</div></div>'
        for label, value, note in values
    ) + "</div>"


def chart_svg() -> str:
    points = [(18, 170), (88, 145), (158, 158), (228, 110), (298, 122), (368, 74), (438, 88), (508, 52), (578, 66), (648, 34)]
    line = " ".join(f"{x},{y}" for x, y in points)
    dots = "".join(f'<circle class="dot" cx="{x}" cy="{y}" r="4"/>' for x, y in points)
    return (
        '<svg class="trend-line" viewBox="0 0 680 220" preserveAspectRatio="none">'
        + "".join(f'<line class="grid" x1="12" y1="{y}" x2="668" y2="{y}"/>' for y in (34, 78, 122, 166))
        + f'<polygon class="area" points="18,190 {line} 648,190"/>'
        + f'<polyline class="line" points="{line}"/>{dots}</svg>'
    )


def common_table(path: list[str], data: dict[str, Any]) -> str:
    columns = data["columns"]
    header = "".join(f"<th>{esc(label)}</th>" for label in columns[:6]) + '<th class="text-right">操作</th>'
    return f"""
      <section class="section">
        <div class="section-head"><div><h2>{esc(path[-1])}列表</h2><p>共 {len(data["rows"])} 条静态演示数据，可按关键词即时过滤。</p></div>
          <a-button @click="runAction('已刷新列表')">刷新</a-button></div>
        <div class="filter-grid" style="margin-bottom:14px">
          <div class="field"><label>关键词</label><a-input v-model:value="keyword" placeholder="搜索编号、名称、状态" allow-clear></a-input></div>
          <div class="field"><label>状态</label><a-select placeholder="全部状态" allow-clear><a-select-option value="done">已完成</a-select-option><a-select-option value="pending">待处理</a-select-option></a-select></div>
          <div class="field"><label>仓库</label><a-select placeholder="全部仓库" allow-clear><a-select-option value="A">华东一号仓</a-select-option><a-select-option value="B">物联网仓</a-select-option></a-select></div>
          <div class="field"><label>日期</label><a-date-picker style="width:100%" placeholder="请选择日期"></a-date-picker></div>
          <div class="actions"><a-button>重置</a-button><a-button type="primary" @click="runAction('查询完成')">查询</a-button></div>
        </div>
        <div class="table-wrap"><table class="data-table"><thead><tr>{header}</tr></thead><tbody>
          <tr v-for="row in filteredRows" :key="row.id">
            <td v-for="(label, index) in pageData.columns.slice(0,5)" :key="label" :class="{{'code': index===0}}">{{{{ row['c' + (index + 1)] }}}}</td>
            <td><span class="status" :class="row.statusClass">{{{{ row.status }}}}</span></td>
            <td class="text-right"><a-button type="link" size="small" @click="openDetail(row)">详情</a-button><a-button type="link" size="small" @click="openEdit(row)">编辑</a-button></td>
          </tr>
        </tbody></table></div>
        <div class="table-footer"><span>已显示 {{{{ filteredRows.length }}}} / {len(data["rows"])} 条</span><a-pagination :total="{len(data["rows"])}" :page-size="8" show-size-changer size="small"></a-pagination></div>
      </section>
    """


def dashboard_body(path: list[str], data: dict[str, Any]) -> str:
    entity = data["entity"]
    recent = data["rows"][:5]
    todo = "".join(
        f'<div class="todo-item"><div><strong>{esc(row["c1"])}</strong><small>{esc(row["c3"])} · {esc(row["time"])}</small></div>'
        f'<div class="actions"><span class="status {status_class(row["status"])}">{esc(row["status"])}</span>'
        f'<a-button type="link" size="small" @click="openEdit(pageData.rows[{data["rows"].index(row)}])">编辑</a-button></div></div>'
        for row in recent
    )
    return f"""
      {metric_cards(path, entity)}
      <div class="split">
        <div class="panel"><div class="panel-title"><strong>{esc(path[-1])}趋势</strong><span>最近 7 天 · 静态数据</span></div>{chart_svg()}</div>
        <div class="panel"><div class="panel-title"><strong>业务占比</strong><span>按当前模块</span></div>
          <div class="chart" style="height:230px">
            <div class="bar" style="height:76%"></div><div class="bar" style="height:52%"></div><div class="bar" style="height:88%"></div>
            <div class="bar" style="height:66%"></div><div class="bar" style="height:44%"></div>
          </div>
        </div>
      </div>
      <section class="section"><div class="section-head"><div><h2>最近动态</h2><p>打开详情可查看静态记录。</p></div><a-button @click="runAction('已导出数据')">导出数据</a-button></div>
        <div class="todo-list">{todo}</div>
      </section>
    """


def home_body(path: list[str], data: dict[str, Any], nodes: list[dict[str, Any]]) -> str:
    quick_items = [
        ("出库订单", "出库单", "出"),
        ("入库计划单", "入库单", "入"),
        ("入库任务", "入库任务", "入"),
        ("出库任务", "出库任务", "出"),
        ("库存明细查询", "库存查询", "库"),
        ("波次查询", "波次查询", "波"),
        ("商品信息", "商品维护", "商"),
        ("生成盘点单", "库存盘点", "盘"),
        ("货位管理", "库位管理", "位"),
        ("对账单查询", "对账报表", "对"),
        ("质检异常处理", "异常处理", "异"),
    ]
    by_title = {node["path"][-1]: node["path"] for node in leaves(nodes)}
    cards = []
    current_dir = target_for(path).parent
    for title, label, mark in quick_items:
        if title not in by_title:
            continue
        href = href_for(target_for(by_title[title]), current_dir)
        badge = ""
        if label == "入库任务":
            badge = '<b>76</b>'
        elif label == "出库任务":
            badge = '<b>76</b>'
        elif label == "波次查询":
            badge = '<b>58</b>'
        elif label == "商品维护":
            badge = '<b>1</b>'
        elif label == "库存盘点":
            badge = '<b>50</b>'
        elif label == "异常处理":
            badge = '<b>3</b>'
        cards.append(
            f'<a class="quick-action" href="{esc(href)}">{badge}<i>{esc(mark)}</i>'
            f'<span>{esc(label)}</span></a>'
        )
    top_path = by_title.get("系统管理", ["系统管理"])
    cards.append(
        f'<a class="quick-action" href="{esc(href_for(target_for(top_path), current_dir))}">'
        '<i>+</i><span>更多</span></a>'
    )
    todo_rows = [
        ("紧急", "出库订单分拣异常，需人工处理", "SO202609120002", "订单异常", "10657h 47m 超时", "超级管理员"),
        ("紧急", "出库订单分拣异常，需人工处理", "SO202511070001", "订单异常", "9320h 6m 超时", "超级管理员"),
        ("紧急", "出库订单分拣异常，需人工处理", "SO202511280005", "订单异常", "8809h 33m 超时", "技术测试账号"),
        ("高", "预到货单待审核", "PO20240723002", "入库审核", "20649h 18m 超时", "测试用户01"),
        ("高", "预到货单待审核", "PO20240723004", "入库审核", "20645h 46m 超时", "超级管理员"),
        ("高", "预到货单待审核", "PO20250827001", "入库审核", "11043h 39m 超时", "超级管理员"),
        ("高", "波次待拣货/拣货中", "BC20240821001", "拣货任务", "19947h 10m 超时", "测试用户01"),
    ]
    todo_html = "".join(
        f'<tr><td><span class="priority{" high" if level == "高" else ""}">{level}</span></td>'
        f'<td>{esc(task)}<small>{esc(code)}</small></td><td><span class="status status-default">{esc(kind)}</span></td>'
        f'<td><span class="{"status status-error" if "超时" in duration else ""}">{esc(duration)}</span></td>'
        f'<td>{esc(owner)}</td><td><a href="#" onclick="return false">处理</a></td></tr>'
        for level, task, code, kind, duration, owner in todo_rows
    )
    return f"""
      <div class="home-greeting">
        <div><h2>下午好，超级管理员</h2><p>物联网仓 · 2026 年 11 月 30 日 星期一 · 实时同步 · 更新于 2026-11-30 17:37</p></div>
        <div class="home-controls">
          <a-select value="物联网仓"><a-select-option value="物联网仓">物联网仓</a-select-option></a-select>
          <a-button type="primary">今日</a-button><a-button>近 7 日</a-button><a-button>近 30 天</a-button><a-button>自定义</a-button>
          <a-button @click="runAction('已刷新首页数据')">↻</a-button>
        </div>
      </div>
      <div class="quick-actions">{"".join(cards)}</div>
      <div class="alert-grid">
        <div class="alert-card"><div class="alert-card-head"><i>订</i>订单异常</div><strong>3 <small>笔</small></strong><p>分拣状态缺货中 / 部分分配</p></div>
        <div class="alert-card"><div class="alert-card-head"><i style="background:#fff7e6;color:#faad14">待</i>待审核入库单</div><strong>76 <small>张</small></strong><p>预到货单新建/待审核</p></div>
        <div class="alert-card"><div class="alert-card-head"><i style="background:#eef4ff;color:#5b8ee5">作</i>作业超时</div><strong>67 <small>个</small></strong><p>创建起 8 小时仍待审/已审</p></div>
        <div class="alert-card"><div class="alert-card-head"><i>库</i>库存预警</div><strong>0 <small>项</small></strong><p>货位库存低于最低库存</p></div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><header>今日新增订单 <span>↑ 100% 较上期</span></header><strong>1 <small>单</small></strong><p>目标 —</p><svg class="kpi-spark" viewBox="0 0 110 40"><path d="M2 34 L38 34 L50 17 L61 33 L75 23 L82 8 L92 32 L108 32" fill="none" stroke="#6f9ff7" stroke-width="2"/></svg></div>
        <div class="kpi-card"><header>订单总金额 <span>↑ 0% 较上期</span></header><strong>0 <small>元</small></strong><p>客单价 ¥0</p><svg class="kpi-spark" viewBox="0 0 110 40"><path d="M2 34 H108" fill="none" stroke="#6f9ff7" stroke-width="2"/></svg></div>
        <div class="kpi-card"><header>出库完成订单 <span>↑ 0% 较上期</span></header><strong>0 <small>单</small></strong><p>完成率 0.0%</p><svg class="kpi-spark" viewBox="0 0 110 40"><path d="M2 34 H108" fill="none" stroke="#6f9ff7" stroke-width="2"/></svg></div>
        <div class="kpi-card"><header>拣货波次 <span>↑ 100% 较上期</span></header><strong>1 <small>个</small></strong><p>波次合计</p><svg class="kpi-spark" viewBox="0 0 110 40"><path d="M2 34 L24 34 L30 21 L39 36 L48 10 L57 34 L70 22 L82 9 L95 32 L108 32" fill="none" stroke="#6f9ff7" stroke-width="2"/></svg></div>
      </div>
      <div class="home-split">
        <div class="home-panel">
          <div class="home-panel-head"><div><h3>订单趋势</h3><p>今日 08:00 - 18:00</p></div><div class="legend"><span class="outbound"><i></i>出库 1 单</span><span class="inbound"><i></i>入库 6 单</span></div></div>
          <svg viewBox="0 0 760 250" style="width:100%;height:250px" preserveAspectRatio="none">
            <g stroke="#eef1f2" stroke-width="1"><line x1="34" y1="30" x2="744" y2="30"/><line x1="34" y1="75" x2="744" y2="75"/><line x1="34" y1="120" x2="744" y2="120"/><line x1="34" y1="165" x2="744" y2="165"/><line x1="34" y1="210" x2="744" y2="210"/></g>
            <g fill="#9aa4ac" font-size="9" text-anchor="middle"><text x="34" y="230">08:00</text><text x="105" y="230">09:00</text><text x="176" y="230">10:00</text><text x="247" y="230">11:00</text><text x="318" y="230">12:00</text><text x="389" y="230">13:00</text><text x="460" y="230">14:00</text><text x="531" y="230">15:00</text><text x="602" y="230">16:00</text><text x="673" y="230">17:00</text><text x="744" y="230">18:00</text></g>
            <path d="M34 210 C65 210 76 110 112 110 C150 110 157 210 185 210 C213 210 222 130 250 130 C280 130 286 210 319 210 C350 210 358 90 390 90 C424 90 430 210 460 210 C493 210 500 130 531 130 C565 130 572 210 603 210 C635 210 641 90 673 90 C705 90 722 210 744 210 L744 210 L34 210Z" fill="rgba(66,183,174,.14)" stroke="#42b7ae" stroke-width="2"/>
            <path d="M34 210 C66 210 82 140 112 140 C143 140 158 210 184 210 C212 210 228 132 258 132 C291 132 307 210 335 210 C365 210 381 210 410 210 C438 210 456 210 484 210 C513 210 531 210 560 210 C588 210 610 210 638 210 C667 210 691 210 718 210 L744 210" fill="rgba(111,159,247,.12)" stroke="#6f9ff7" stroke-width="2"/>
          </svg>
        </div>
        <div class="home-panel">
          <div class="home-panel-head"><div><h3>库存健康度</h3></div><span class="prototype-tag">全仓 SKU 27</span></div>
          <div class="health-body"><div class="donut"><strong>7%</strong></div><div class="health-legend"><div><span><i></i>健康</span><b>7%</b></div><div><span><i style="background:#f7b64b"></i>预警</span><b>0%</b></div><div><span><i style="background:#a8b3c2"></i>呆滞</span><b>93%</b></div></div></div>
          <div class="health-list"><div class="health-row"><div><strong>69123</strong><small>60 天无动销</small></div><span>呆滞</span></div><div class="health-row"><div><strong>10020400034</strong><small>60 天无动销</small></div><span>呆滞</span></div><div class="health-row"><div><strong>69123</strong><small>60 天无动销</small></div><span>呆滞</span></div></div>
          <div class="progress-item" style="margin-top:14px"><header><span>库容占用</span><b>5%</b></header><div class="progress-track"><span style="width:5%"></span></div></div>
        </div>
      </div>
      <div class="home-split">
        <div class="home-panel">
          <div class="home-panel-head"><div><h3>待办中心</h3></div><div class="actions"><a-button>批量处理</a-button><a-button>全部任务</a-button></div></div>
          <div class="todo-tabs"><span>全部（157）</span><span>订单异常（3）</span><span>入库审核（76）</span><span>拣货任务（58）</span><span>库存事务（20）</span></div>
          <div class="table-wrap" style="margin-top:12px"><table class="todo-table"><thead><tr><th>优先级</th><th>任务内容</th><th>类型</th><th>停留时长</th><th>处理人</th><th>操作</th></tr></thead><tbody>{todo_html}</tbody></table></div>
          <div class="table-footer"><span>共 157 项待办，其中 7 条已超 SLA</span><a href="#" onclick="return false">查看全部</a></div>
        </div>
        <div>
          <div class="home-panel">
            <div class="home-panel-head"><div><h3>今日作业进度</h3></div></div>
            <div class="progress-list">
              <div class="progress-item"><header><span>收货上架</span><b>6 / 6 · 100%</b></header><div class="progress-track"><span style="width:100%"></span></div></div>
              <div class="progress-item"><header><span>波次拣货</span><b>0 / 1 · 0%</b></header><div class="progress-track"><span style="width:0"></span></div></div>
              <div class="progress-item"><header><span>复核打包</span><b>0 / 1 · 0%</b></header><div class="progress-track"><span style="width:0"></span></div></div>
              <div class="progress-item"><header><span>装车发运</span><b>0 / 1 · 0%</b></header><div class="progress-track"><span style="width:0"></span></div></div>
            </div>
            <div class="health-row" style="margin-top:14px"><div><strong>月台占用 0/0</strong><small>当前排队车辆</small></div><span>待装车辆 0</span></div>
          </div>
          <div class="home-panel" style="margin-top:14px">
            <div class="home-panel-head"><div><h3>公告与规则</h3></div></div>
            <div class="announcement-list" style="margin-top:0">
              <div class="announcement-item"><div class="announcement-icon">作</div><div><strong>[WB-SEED] 本周作业计划</strong><small>作业计划 · 11-26 11:59</small></div></div>
              <div class="announcement-item"><div class="announcement-icon">规</div><div><strong>[WB-SEED] 出库分拣规则变更</strong><small>规则变更 · 11-26 11:59</small></div></div>
              <div class="announcement-item"><div class="announcement-icon">系</div><div><strong>[WB-SEED] 系统维护窗口通知</strong><small>系统公告 · 11-26 11:59</small></div></div>
            </div>
          </div>
        </div>
      </div>
      <section class="home-panel" style="margin-top:14px">
        <div class="home-panel-head"><div><h3>客户订单分析</h3><p>近 30 日 · 按出库订单客户维度</p></div><div class="legend"><span>客户总数 0</span><span>平均成交率 0%</span><span>取消订单 0</span></div></div>
        <div class="table-wrap"><table class="customer-table"><thead><tr><th>客户</th><th>订单量</th><th>成交 / 取消</th><th>成交额</th><th>成交率</th><th>近 7 日趋势</th><th>最近下单</th><th>操作</th></tr></thead><tbody>
          <tr><td><div class="customer-name"><span class="customer-avatar">测</span><div><strong>测试货主</strong><small style="display:block;color:#999;font-size:10px">普通客户</small></div></div></td><td>1</td><td>0 / 0</td><td>¥0</td><td>0%</td><td><svg width="100" height="24" viewBox="0 0 100 24"><path d="M2 12 C20 4 32 19 50 13 C65 8 80 17 98 12" fill="none" stroke="#42b7ae" stroke-width="2"/></svg></td><td>今天 10:56</td><td><a href="#" onclick="return false">查看</a></td></tr>
        </tbody></table></div>
      </section>
    """


def scan_body(path: list[str], data: dict[str, Any]) -> str:
    entity = data["entity"]
    recent = data["rows"][:6]
    rows = "".join(
        f"<tr><td class='code'>{esc(row['c1'])}</td><td>{esc(row['c2'])}</td><td>{esc(row['c3'])}</td>"
        f"<td>{esc(row['c5'])}</td><td><span class='status {status_class(row['status'])}'>{esc(row['status'])}</span></td>"
        f"<td>{esc(row['time'])}</td><td class='text-right'>"
        f"<a-button type='link' size='small' @click=\"openEdit(pageData.rows[{index}])\">编辑</a-button></td></tr>"
        for index, row in enumerate(recent)
    )
    return f"""
      {metric_cards(path, entity)}
      <div class="scan-layout">
        <div class="scan-box"><h2>{esc(path[-1])}</h2><p>扫描或输入业务单号后加载任务；当前只展示静态演示数据。</p>
          <div class="scan-input-row"><a-input placeholder="扫描单号 / 商品条码 / LPN" @press-enter="runAction('已载入演示任务')"></a-input>
            <a-button type="primary" @click="runAction('已载入演示任务')">载入</a-button></div>
          <div class="scan-result"><div class="kv-grid">
            <div class="kv"><label>作业单号</label><strong>{esc(data['rows'][0]['c1'])}</strong></div>
            <div class="kv"><label>当前状态</label><strong>{esc(data['rows'][0]['status'])}</strong></div>
            <div class="kv"><label>仓库</label><strong>{esc(data['rows'][0]['c3'])}</strong></div>
            <div class="kv"><label>计划数量</label><strong>{esc(data['rows'][0]['c5'])}</strong></div>
          </div></div>
          <div class="actions" style="margin-top:14px;justify-content:flex-start"><a-button @click="runAction('扫描记录已清空')">清空</a-button>
            <a-button type="primary" @click="runAction('作业已模拟完成')">完成本次作业</a-button></div>
        </div>
        <div class="panel"><div class="panel-title"><strong>任务明细</strong><span>演示数据</span></div>
          <div class="kv-grid">
            <div class="kv"><label>商品编号</label><strong>P-100238</strong></div><div class="kv"><label>商品名称</label><strong>原味燕麦片</strong></div>
            <div class="kv"><label>批次号</label><strong>B20261128001</strong></div><div class="kv"><label>货位</label><strong>A-01-02-03</strong></div>
            <div class="kv"><label>建议数量</label><strong>120</strong></div><div class="kv"><label>已处理</label><strong>0</strong></div>
          </div>
          <div class="notice">现场作业原型仅演示任务载入、扫描反馈和完成状态，不连接 PDA 或真实接口。</div>
        </div>
      </div>
      <section class="section"><div class="section-head"><div><h2>最近作业记录</h2><p>最近 6 条静态记录。</p></div></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>单号</th><th>业务类型</th><th>仓库</th><th>数量</th><th>状态</th><th>时间</th><th class="text-right">操作</th></tr></thead><tbody>{rows}</tbody></table></div>
      </section>
    """


def task_body(path: list[str], data: dict[str, Any]) -> str:
    entity = data["entity"]
    return f"""
      {metric_cards(path, entity)}
      <section class="section">
        <div class="section-head"><div><h2>{esc(path[-1])}</h2><p>点击任务单号可打开对应编辑页面。</p></div>
          <div class="actions"><a-button @click="runAction('任务已刷新')">刷新</a-button>
            <a-button type="primary" @click="openCreate">生成任务</a-button></div></div>
        <div class="filter-grid" style="margin-bottom:14px">
          <div class="field"><label>关键词</label><a-input v-model:value="keyword" placeholder="任务单号 / 仓库 / 商品编号 / 条码 / 品名" allow-clear></a-input></div>
          <div class="field"><label>任务状态</label><a-select placeholder="全部状态" allow-clear><a-select-option value="pending">待处理</a-select-option><a-select-option value="done">已完成</a-select-option></a-select></div>
          <div class="field"><label>仓库</label><a-select placeholder="全部仓库" allow-clear><a-select-option value="a">物联网仓</a-select-option><a-select-option value="b">成品库</a-select-option></a-select></div>
          <div class="field"><label>日期</label><a-date-picker style="width:100%" placeholder="请选择日期"></a-date-picker></div>
          <div class="actions"><a-button @click="keyword=''">重置</a-button><a-button type="primary" @click="runAction('查询完成')">查询</a-button></div>
        </div>
        <div class="table-wrap"><table class="data-table"><thead><tr>
          <th>任务单号</th><th>状态</th><th>仓库 / 货主</th><th>任务摘要</th><th>创建时间</th><th class="text-right">操作</th>
        </tr></thead><tbody>
          <tr v-for="row in filteredTasks" :key="row.id">
            <td><a class="task-code" href="#" @click.prevent="openTask(row)">{{{{ row.code }}}}</a></td>
            <td><span class="status" :class="row.statusClass">{{{{ row.status }}}}</span></td>
            <td>{{{{ row.warehouse }}}} / {{{{ row.owner }}}}</td>
            <td :title="row.summary">{{{{ row.summary }}}}</td>
            <td>{{{{ row.time }}}}</td>
            <td class="text-right"><a-button type="link" size="small" @click="openTask(row)">编辑</a-button></td>
          </tr>
        </tbody></table></div>
        <div class="table-footer"><span>共 {len(data["taskRows"])} 条任务</span><a-pagination :total="{len(data["taskRows"])}" :page-size="10" size="small"></a-pagination></div>
      </section>
    """


def task_modal_html(path: list[str], data: dict[str, Any]) -> str:
    title = esc(path[-1])
    return f"""
      <a-modal v-model:open="taskModalOpen" :title="taskModalTitle" width="1120px" :footer="null"
        ok-text="保存(Ctrl+S)" cancel-text="取消" @ok="submitTask">
        <div class="task-editor">
          <div class="task-editor-main">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <h3>基础信息</h3><div class="actions"><a-button type="link">快捷键</a-button><a-button type="link">列设置</a-button></div>
            </div>
            <div class="task-editor-grid">
              <div v-for="field in taskRow.fields?.slice(0,7)" :key="field.label">
                <label class="task-label">{{{{ field.label }}}}<em v-if="field.label === '容器类型'"> *</em></label>
                <a-input :value="field.value"></a-input>
              </div>
              <div class="span-4"><label class="task-label">备注</label><a-textarea :rows="3" placeholder="请输入备注"></a-textarea></div>
            </div>
            <div class="task-editor-actions"><a-button @click="taskModalOpen=false">取消</a-button>
              <a-button type="primary" @click="submitTask">保存(Ctrl+S)</a-button></div>
          </div>
          <aside class="task-editor-side">
            <section><h3>属性</h3><div class="task-property" style="margin-top:14px"><span>是否可用</span><span class="task-switch"></span></div></section>
            <section><h4>创建信息</h4><div class="task-info"><div><span>创建人</span><b>仓配一体化</b></div>
              <div><span>创建时间</span><b>{{{{ taskRow.time }}}}</b></div><div><span>修改时间</span><b>{{{{ taskRow.time }}}}</b></div></div></section>
            <section><h4>附件/评论</h4><div class="task-info"><div><span>附件</span></div></div>
              <div class="task-upload"><button>上传附件</button><div>文件大小不超过 50 MB</div><div style="margin-top:16px">暂无附件</div></div>
              <div class="task-comment"><span>评论区&nbsp;&nbsp; 暂无评论</span><button type="button">＋</button></div></section>
          </aside>
        </div>
      </a-modal>
    """


def config_body(path: list[str], data: dict[str, Any]) -> str:
    columns = data["columns"]
    return f"""
      <div class="notice">配置类页面已按当前菜单名称生成，表单字段与操作均为静态原型，不会修改真实系统。</div>
      <div class="config-layout">
        <div class="config-nav">
          <button class="active"><span>{esc(path[-1])}</span><span>12</span></button>
          <button><span>仓库范围</span><span>5</span></button><button><span>业务类型</span><span>8</span></button>
          <button><span>生效记录</span><span>16</span></button><button><span>停用记录</span><span>4</span></button>
        </div>
        <div class="config-body">
          <div class="section-head"><div><h2>基础配置</h2><p>同一区域只保留一个主操作。</p></div><a-button type="primary" @click="openCreate">新增配置</a-button></div>
          <div class="form-grid">
            <div class="field"><label>{esc(columns[1])}</label><a-input value="{esc(path[-1])}"></a-input></div>
            <div class="field"><label>适用仓库</label><a-select value="all"><a-select-option value="all">全部仓库</a-select-option></a-select></div>
            <div class="field"><label>优先级</label><a-input-number value="10" style="width:100%"></a-input-number></div>
            <div class="field"><label>状态</label><a-select value="enabled"><a-select-option value="enabled">启用</a-select-option><a-select-option value="disabled">停用</a-select-option></a-select></div>
          </div>
          <div class="field" style="margin-top:16px"><label>规则说明</label><a-textarea :rows="4" value="按仓库、货主与业务优先级执行；原型中仅展示配置结构。"></a-textarea></div>
          <div class="actions" style="justify-content:flex-start;margin-top:18px"><a-button @click="runAction('测试结果正常')">测试配置</a-button><a-button type="primary" @click="runAction('配置已保存到原型')">保存配置</a-button></div>
        </div>
      </div>
      {common_table(path, data)}
    """


def rule_body(path: list[str], data: dict[str, Any]) -> str:
    title = path[-1]
    type_name = (
        "货位推荐规则"
        if "货位推荐" in title
        else "波次策略"
        if "波次" in title
        else "质检规则"
        if "质检" in title
        else title
    )
    card_specs = [(f"{title[:-2]}基础规则", "启用", "128")]
    if title == "质检规则":
        card_specs = [
            ("数量大必须货检", "启用", "97"),
            ("兜底-质检全局兜底规则", "停用", "55"),
            ("供应商商品质检规则", "启用", "7"),
            ("食用油质检规则", "启用", "6"),
        ]
    elif title != "货位推荐规则" and title != "波次生成规则":
        card_specs = [
            (f"{title[:-2]}基础规则", "启用", "128"),
            (f"{title[:-2]}全局兜底规则", "停用", "55"),
            (f"供应商{title[:-2]}规则", "启用", "7"),
        ]
    cards = []
    warehouses = ["全部", "物联网仓", "非洲大区加纳站"]
    owners = ["全部", "诚信贸易", "中科物联"]
    creators = ["超级管理员", "TTT", "仓配一体化"]
    notes = [
        "按业务优先级匹配，满足条件后执行规则动作。",
        "非洲大区加纳站收货前数量大于等于 500 必须抽检，抽检比例 1%。",
        "默认兜底规则，未命中其他规则时执行。",
    ]
    for index, (name, status, rule_id) in enumerate(card_specs):
        mark = "".join(
            part[0] for part in re.findall(r"[\u4e00-\u9fa5A-Za-z]+", name)[:2]
        )[:2] or "规"
        cards.append(
            f'<article class="rule-card" v-show="{esc(f"ruleVisible({json.dumps(name, ensure_ascii=False)})")}">'
            f'<div class="rule-card-head"><div class="rule-card-title">'
            f'<span class="rule-avatar">{esc(mark)}</span><div><h3>{esc(name)}</h3>'
            f'<span class="status {status_class(status)}">{esc(status)}</span></div><span class="rule-check"></span></div></div>'
            f'<div class="rule-section"><h4>基础信息</h4><div class="rule-section-title">{esc(name)}</div>'
            f'<div class="rule-meta"><span>仓库名称：<b>{esc(warehouses[index % 3])}</b></span>'
            f'<span>货主名称：<b>{esc(owners[index % 3])}</b></span><span>优先级：<b>{index + 1}</b></span>'
            f'<span>规则类型：<b>{esc(type_name)}</b></span></div></div>'
            f'<div class="rule-section"><h4>其他信息</h4><div class="rule-meta">'
            f'<span>创建人：<b>{esc(creators[index % 3])}</b></span><span>规则ID：<b>{rule_id}</b></span>'
            f'<span>创建时间：<b>2026-11-30 11:13:04</b></span><span>修改时间：<b>2026-11-30 11:13:04</b></span>'
            f'<span style="grid-column:1/-1">备注：<b>{esc(notes[index % 3])}</b></span></div></div>'
            '<div class="rule-footer"><button type="button" @click="runAction(\'规则已开启\')">开启</button>'
            '<button type="button" @click="runAction(\'规则已停用\')">停用</button>'
            '<button type="button" @click="openRuleEdit">编辑</button></div></article>'
        )
    return f"""
      <div class="rule-toolbar">
        <div class="left"><a-button>全选</a-button><a-button type="primary" @click="openRuleCreate">＋ 新建</a-button>
          <a-button @click="runAction('列表已刷新')">刷新</a-button><a-button danger @click="runAction('请先选择需要删除的规则')">删除</a-button></div>
        <div class="right"><a-input class="search" placeholder="通过关键字搜索" v-model:value="keyword" allow-clear></a-input>
          <a-button @click="runAction('搜索完成')">搜索</a-button><a-button @click="keyword=''">重置</a-button>
          <a-button @click="runAction('高级筛选已展开')">高级筛选</a-button></div>
      </div>
      <div class="rule-grid">{"".join(cards)}</div>
      <div class="rule-pager"><span>全选 &nbsp; {len(cards)}/{len(cards)} 共：{len(cards)} 项</span>
        <a-pagination :total="{len(cards)}" :page-size="9" size="small"></a-pagination></div>
    """


def rule_modal_html(path: list[str]) -> str:
    title = esc(path[-1])
    return f"""
      <a-modal v-model:open="ruleModalOpen" title="数据编辑" width="960px" ok-text="确定" cancel-text="取消" @ok="submitRule">
        <div class="rule-editor-tabs"><strong>基础信息</strong><span>规则条件设置</span><span>规则动作设置</span></div>
        <div class="rule-form">
          <a-form-item label="规则ID"><a-input value="128" disabled></a-input></a-form-item>
          <a-form-item label="规则名称" required><a-input value="{title}基础规则"></a-input></a-form-item>
          <a-form-item label="规则类型"><a-input value="{title}" disabled></a-input></a-form-item>
          <a-form-item label="仓库名称"><a-select value="all"><a-select-option value="all">全部</a-select-option><a-select-option value="wms">物联网仓</a-select-option></a-select></a-form-item>
          <a-form-item label="货主名称"><a-select value="all"><a-select-option value="all">全部</a-select-option><a-select-option value="owner">诚信贸易</a-select-option></a-select></a-form-item>
          <a-form-item label="是否启用"><span class="status status-success">启用</span></a-form-item>
          <a-form-item label="优先级"><a-input-number value="1" :min="0" style="width:100%"></a-input-number></a-form-item>
          <a-form-item label="按库区推荐"><a-select placeholder="请选择"><a-select-option value="all">全部库区</a-select-option></a-select></a-form-item>
        </div>
        <section class="rule-condition"><h4>规则条件设置</h4>
          <div class="condition-line"><span class="compound">且</span><span>空</span></div>
          <div class="condition-line"><span style="width:24px"></span><a-button type="link" size="small">添加条件</a-button></div>
        </section>
        <section class="rule-condition"><h4>规则动作设置</h4>
          <div class="action-row"><a-select value="priority"><a-select-option value="priority">货位优先级</a-select-option><a-select-option value="area">按库区推荐</a-select-option></a-select>
            <a-select value="contains"><a-select-option value="contains">包含</a-select-option></a-select>
            <div class="tag-list"><span>未使用的货位 ×</span><span>已有库存货位 ×</span></div><a-button type="link">🗑</a-button></div>
        </section>
        <section class="rule-condition"><h4>其他信息</h4>
          <div class="rule-form" style="margin-bottom:0"><a-form-item label="创建时间"><a-input value="2026-11-30 11:13:04" disabled></a-input></a-form-item>
            <a-form-item label="修改时间"><a-input value="2026-11-30 11:13:04" disabled></a-input></a-form-item></div>
        </section>
      </a-modal>
    """


def list_body(path: list[str], data: dict[str, Any]) -> str:
    entity = data["entity"]
    return f"""
      {metric_cards(path, entity)}
      {common_table(path, data)}
    """


def head_actions(path: list[str]) -> str:
    kind = page_kind(path)
    if kind == "task":
        return (
            '<a-button @click="runAction(\'任务已刷新\')">刷新</a-button>'
            '<a-button type="primary" @click="openCreate">生成任务</a-button>'
        )
    if kind == "rule":
        return (
            '<a-button @click="runAction(\'列表已刷新\')">刷新</a-button>'
            '<a-button @click="runAction(\'请先选择需要删除的规则\')">删除</a-button>'
            '<a-button type="primary" @click="openRuleCreate">新建</a-button>'
        )
    if kind == "scan":
        return (
            '<a-button @click="runAction(\'任务查询已打开\')">查询任务</a-button>'
            '<a-button @click="openCreate">新增</a-button>'
            '<a-button type="primary" @click="runAction(\'作业已开始\')">开始作业</a-button>'
        )
    if kind == "dashboard" or (len(path) == 1 and path[0] == "首页"):
        return (
            '<a-button @click="runAction(\'已刷新数据\')">刷新数据</a-button>'
            '<a-button @click="openCreate">新增</a-button>'
            '<a-button type="primary" @click="runAction(\'已导出数据\')">导出数据</a-button>'
        )
    if kind == "config":
        return (
            '<a-button @click="runAction(\'导入模板已打开\')">导入配置</a-button>'
            '<a-button type="primary" @click="openCreate">新增配置</a-button>'
        )
    return (
        '<a-button @click="runAction(\'导入模板已打开\')">导入</a-button>'
        '<a-button @click="runAction(\'导出任务已创建\')">导出</a-button>'
        '<a-button type="primary" @click="openCreate">新建</a-button>'
    )


def modal_html(path: list[str], data: dict[str, Any]) -> str:
    columns = data["columns"]
    first, second = columns[0], columns[1]
    third = columns[2] if len(columns) > 2 else "仓库"
    fourth = columns[3] if len(columns) > 3 else "货主"
    fifth = columns[4] if len(columns) > 4 else "业务数量"
    sixth = columns[5] if len(columns) > 5 else "状态"
    return f"""
      <a-form layout="vertical">
        <div class="form-grid">
          <a-form-item label="{esc(first)}"><a-input :value="modalRow.c1" placeholder="系统生成或手工填写"></a-input></a-form-item>
          <a-form-item label="{esc(second)}" required><a-input :value="modalRow.c2" placeholder="请输入{esc(second)}"></a-input></a-form-item>
          <a-form-item label="{esc(third)}"><a-input :value="modalRow.c3" placeholder="请输入{esc(third)}"></a-input></a-form-item>
          <a-form-item label="{esc(fourth)}"><a-input :value="modalRow.c4" placeholder="请输入{esc(fourth)}"></a-input></a-form-item>
          <a-form-item label="{esc(fifth)}"><a-input :value="modalRow.c5" placeholder="请输入{esc(fifth)}"></a-input></a-form-item>
          <a-form-item label="{esc(sixth)}"><a-input :value="modalRow.c6" placeholder="请选择或输入{esc(sixth)}"></a-input></a-form-item>
        </div>
        <a-form-item label="备注"><a-textarea :rows="3" placeholder="补充业务说明"></a-textarea></a-form-item>
        <div class="notice">保存只会更新当前静态原型，不会调用 WMS 接口。</div>
      </a-form>
    """


def description_for(path: list[str]) -> str:
    top = path[0]
    title = path[-1]
    kind = page_kind(path)
    labels = {
        "dashboard": "查看关键指标、业务趋势与处理进度。",
        "scan": "按作业单号或条码载入任务并模拟现场操作。",
        "config": "维护业务规则、基础参数和生效范围。",
        "home": "聚合仓配业务指标、待办和常用入口。",
        "list": "查询业务单据，支持筛选、详情与弹窗操作。",
    }
    return f"{labels.get(kind, labels['list'])} 当前页面归入“{top}”模块，静态演示对象为{title}。"


def body_for(
    path: list[str], data: dict[str, Any], nodes: list[dict[str, Any]]
) -> str:
    kind = data["kind"]
    if kind == "home":
        return home_body(path, data, nodes)
    if kind == "dashboard":
        return dashboard_body(path, data)
    if kind == "scan":
        return scan_body(path, data)
    if kind == "task":
        return task_body(path, data)
    if kind == "config":
        return config_body(path, data)
    if kind == "rule":
        return rule_body(path, data)
    return list_body(path, data)


def render_leaf(
    path: list[str],
    route: dict[str, Any] | None,
    nodes: list[dict[str, Any]],
) -> str:
    columns, _ = fields_for(path)
    data = page_data(path, columns)
    target = target_for(path)
    current_dir = target.parent
    source_route = (route or {}).get("path") or "仅菜单节点 / 无独立路由"
    return (
        FORMAT.replace("@@CSS@@", BASE_CSS)
        .replace("@@VENDOR@@", vendor_for(current_dir))
        .replace("@@TITLE@@", esc(path[-1]))
        .replace("@@TOP@@", esc(path[0]))
        .replace("@@PARENT@@", esc(path[-2] if len(path) > 1 else "工作台"))
        .replace("@@FULL_PATH@@", esc(" / ".join(path)))
        .replace("@@ROUTE@@", esc(source_route))
        .replace("@@DESCRIPTION@@", esc(description_for(path)))
        .replace("@@NAV@@", nav_html(nodes, path, current_dir))
        .replace("@@HEAD_ACTIONS@@", head_actions(path))
        .replace("@@BODY@@", body_for(path, data, nodes))
        .replace("@@MODAL@@", modal_html(path, data))
        .replace(
            "@@RULE_MODAL@@",
            rule_modal_html(path) if data["kind"] == "rule" else "",
        )
        .replace(
            "@@TASK_MODAL@@",
            task_modal_html(path, data) if data["kind"] == "task" else "",
        )
        .replace("@@PAGE_DATA@@", json.dumps(data, ensure_ascii=False))
    )


def render_catalog(
    path: list[str],
    node: dict[str, Any],
    nodes: list[dict[str, Any]],
    leaf_count: int,
) -> str:
    current_dir = target_for(path).parent
    cards = []
    for child in node["children"]:
        href = href_for(target_for(child["path"]), current_dir)
        child_leaf_count = len(leaves([child]))
        desc = f"{child_leaf_count} 个下级页面" if child["children"] else "查看页面原型"
        cards.append(
            f'<a class="catalog-card" href="{esc(href)}"><h3>{esc(child["title"])}</h3>'
            f'<p>目录层级：{" / ".join(child["path"])}</p><span>{desc} →</span></a>'
        )
    return (
        CATALOG_FORMAT.replace("@@CSS@@", BASE_CSS)
        .replace("@@VENDOR@@", vendor_for(current_dir))
        .replace("@@COUNT@@", str(leaf_count))
        .replace("@@TITLE@@", esc(path[-1]))
        .replace("@@TOP@@", esc(path[0]))
        .replace("@@NAV@@", nav_html(nodes, path, current_dir))
        .replace("@@CARDS@@", "".join(cards))
    )


def render_root(nodes: list[dict[str, Any]], leaf_count: int) -> str:
    cards = []
    for node in nodes:
        href = href_for(target_for(node["path"]), ROOT)
        desc = "业务工作台与常用入口" if node["path"] == ["首页"] else f"{len(leaves([node]))} 个页面"
        cards.append(
            f'<a class="catalog-card" href="{esc(href)}"><h3>{esc(node["title"])}</h3>'
            f'<p>{esc(desc)}，目录名称与层级保持与原菜单一致。</p><span>进入目录 →</span></a>'
        )
    return (
        CATALOG_FORMAT.replace("@@CSS@@", BASE_CSS)
        .replace("@@VENDOR@@", vendor_for(ROOT))
        .replace("@@COUNT@@", str(leaf_count))
        .replace("@@TITLE@@", "WMS 全量页面原型")
        .replace("@@TOP@@", "全部模块")
        .replace("@@NAV@@", nav_html(nodes, [], ROOT))
        .replace("@@CARDS@@", "".join(cards))
    )


def main() -> None:
    plan = json.loads(PLAN_PATH.read_text(encoding="utf-8"))
    node_list = all_nodes(plan)
    leaf_count = len(leaves(plan))
    # Rebuild generated directories only when they belong to the menu plan.
    known_tops = {node["title"] for node in plan}
    for child in ROOT.iterdir():
        if child.name in known_tops and child.is_dir():
            shutil.rmtree(child)
    for node in node_list:
        path = node["path"]
        target = target_for(path)
        target.parent.mkdir(parents=True, exist_ok=True)
        if node["children"]:
            content = render_catalog(path, node, plan, leaf_count)
        else:
            content = render_leaf(path, node.get("route"), plan)
        target.write_text(content, encoding="utf-8")
    (ROOT / "index.html").write_text(render_root(plan, leaf_count), encoding="utf-8")
    print(f"Generated {len(node_list)} menu pages ({leaf_count} leaf pages).")


if __name__ == "__main__":
    main()
