# Ctrip 软件测试 · 07 组

**组员**　史浩廷

| 用例与复现步骤 | 需求 | 实际结果 | 截图与对照 |
| --- | --- | --- | --- |
| [01 · 改日期后从旧票价卡预订](01-booking-date.md)（白盒） | REQ-2.7、REQ-2.12 | 7 月 22 日只列出 CZ3401，但旧卡片能打开当天 JD5162 的预订页。 | [旧票价卡](assets/booking-fare.png) · [预订页](assets/booking-wrong-date.png) · [同日库存](assets/booking-control.png) |
| [02 · 选好返程再改去程](02-round-trip.md)（黑盒） | REQ-2.3 | 把去程改到返程之后，页面显示 `-1 days` 并接受搜索。 | [原行程](assets/round-trip-valid.png) · [负数天数](assets/round-trip-minus-one.png) · [搜索结果](assets/round-trip-result.png) |
| [03 · 从月历选择过去日期](03-monthly-fares.md)（黑盒） | REQ-2.3、REQ-2.8 | 首页禁用 7 月 18 日，结果页月历允许选择并查询同一天。 | [首页日历](assets/calendar-home-disabled.png) · [结果页月历](assets/monthly-past-enabled.png) · [已执行的查询](assets/monthly-past-result.png) |
| [04 · 点击国内机场城市链接](04-airport-links.md)（白盒） | REQ-9.2 | 重庆和长春均打开北京首都机场，成都链接指向正确。 | [城市索引](assets/airport-index.png) · [北京详情](assets/airport-wrong-city.png) · [成都对照](assets/airport-control.png) |

**复现环境**　目标版本 `cfacdb1`，Windows、Python 3.13.2、Microsoft Edge。按仓库说明在 `applications/ctrip` 下运行 `.\start.bat`，打开终端打印的网址。每个用例从新的匿名浏览器会话和应用首页开始，使用课程给定的业务时间 2026-07-19 08:00（北京时间）。[仓库启动说明](../../../../README_cn.md#启动应用)

**核验范围**　四条路径均在目标实现上独立复跑两次。记录保留了页面文字、航班列表、日期按钮的可用状态和点击后的路由。各用例列出对应需求及其基线遗漏的操作，预期依据来自仓库材料和对照路径。尚未实测独立参考系统。[两轮浏览器实测记录](assets/browser-observations.json)
