# KIM WMS 司机端 HTML 原型

入口：打开 `index.html`。原型依据
`http://dev.wms.kim/site/user/amis/amis-engine/46` 当前 WMS 司机端菜单与 AMIS Schema 整理。

## 页面

| 原路由 | 页面 | 文件 |
| --- | --- | --- |
| `/site/user/amis/amis-engine/46` | 首页 | `page-home.html` |
| `/site/user/amis/amis-engine/2314` | 数据大屏 | `page-dashboard.html` |
| `/site/user/amis/amis-engine/2315` | 送货任务 | `page-delivery-tasks.html` |
| `/site/user/amis/amis-engine/2316` | 提货任务 | `page-pickup-tasks.html` |
| `/site/user/amis/amis-engine/2317` | 司机签到 | `page-check-in.html` |
| `/site/user/amis/amis-engine/2318` | 排队查看 | `page-queue.html` |
| `/site/user/amis/amis-engine/2319` | 送货记录 | `page-delivery-records.html` |
| `/site/user/amis/amis-engine/2320` | 提货记录 | `page-pickup-records.html` |
| `/site/user/amis/amis-engine/2322` | 反馈/投诉 | `page-feedback.html` |
| `/site/user/amis/amis-engine/2323` | 个人中心 | `page-profile.html` |

## 弹窗

共 25 个独立弹窗入口，文件统一使用 `modal-*.html` 命名。页面内的“查看、编辑、完成、导入、确认接单、确认提货、预约、车辆、处理、跟进、参数设置、修改密码”等按钮可直接打开对应弹窗。

## 使用与验证

- 使用本地 Vue 3、Ant Design Vue 和 TailwindCSS 依赖，可直接通过 `file://` 打开。
- 10 个页面、25 个弹窗及 390px 移动端均通过 Chromium 浏览器自检，无脚本异常、无页面级横向溢出。
- 页面与弹窗均为静态演示，不连接 WMS 接口。
- 采集与生成工具位于 `_tools/`，验证结果为 `_tools/verify-results.json`。
