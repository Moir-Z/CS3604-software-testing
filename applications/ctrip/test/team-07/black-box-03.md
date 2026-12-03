# BB-07-03：月历允许提交过去的出发日期

## 测试方法与设计依据

黑盒边界值与入口一致性测试。用业务日 2026-07-19 的前一天，比较首页日期选择器和 Monthly fares 两个入口。

## 需求依据

[REQ-2.3](../../requirements/requirements.yaml) 明确禁用 2026-07-18；REQ-2.8 提供月历选日入口。同一出发日期约束应在不同入口保持一致。判定使用固定业务日期，不使用电脑实际日期。

## 与已有测试的区别

[REQ-2.3 baseline](../baseline/REQ-2.3.spec.ts) 只检查首页过去日期；[REQ-2.8 baseline](../baseline/REQ-2.8.spec.ts) 检查月历中的未来日期和价格。本用例选择月历中的过去日期。

## 前置条件与复现步骤

启动 Ctrip，使用新的未登录浏览器会话，默认路线 Chengdu → Guangzhou。

1. 展开首页 Departure date，确认 2026-07-18 已禁用，关闭日历。
2. 保留出发日 2026-07-21，点击 Search flights。
3. 点击 More dates，打开 Monthly fares。
4. 检查并点击 2026-07-18，观察日期字段和结果标题。

## 预期行为与实际行为

预期：过去的 7 月 18 日不能通过月历作为有效出发日提交。

实际：首页禁用该日期，月历却允许点击；点击后日期字段与结果标题变为 2026-07-18，显示 No flights found。三次复现一致。

分析：[pages-flights.js](../../frontend/pages-flights.js) 的 `openMonthlyFares` 无条件生成日期按钮，而首页的 `calendarPopover` 使用 `minDate`。失败在于日期约束缺失，空列表本身不是缺陷。

## 证据与运行命令

首页禁用过去日期：

![首页日历禁用 7 月 18 日](assets/monthly-past-date-control.png)

月历中同一天可点击：

![Monthly fares 中 7 月 18 日可用](assets/monthly-past-date-before.png)

点击后的搜索结果：

![出发日期和标题变为 7 月 18 日](assets/monthly-past-date-actual.png)

日期字段与标题证明过去日期已被用于查询；按钮可用状态也记录在 [results.json](assets/results.json) 的 `monthly-past-date` 中。

依赖见 [README](README.md#自动化复现)。在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case monthly-past-date --repeat 3
```
