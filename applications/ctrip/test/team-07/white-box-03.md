# WB-07-03：旧票价卡使用尚未提交的新日期

## 测试方法与设计依据

白盒状态组合测试。[pages-flights.js](../../frontend/pages-flights.js) 的日期回调立即修改 view.date，但旧航班列表尚未刷新；Book 回调从旧 items 读取航班，却从新的 view.date 读取日期，混合两个状态。

## 需求依据

[REQ-2.7](../../requirements/requirements.yaml) 定义更新搜索结果；REQ-2.12 要求预订保留所选航班的路线、日期和票价。航班身份包括路线、日期和数据集；7 月 22 日发布库存仅有 CZ3401。

## 与已有测试的区别

[REQ-2.7 baseline](../baseline/REQ-2.7.spec.ts) 选择日期后立即 Update results；[REQ-2.12 baseline](../baseline/REQ-2.12.spec.ts) 固定原日期 Book。本用例改变日期但不刷新，直接使用仍展开的旧票价卡。

## 前置条件与复现步骤

启动 Ctrip，使用新未登录浏览器会话，业务日期 2026-07-19。

1. 首页搜索 Chengdu → Guangzhou，出发 2026-07-21。
2. 在 Flight JD5162 中点击 Show fares，保持 Economy fare 展开。
3. 打开结果页 Departure date，选择 2026-07-22，不点 Update results。
4. 点击旧 JD5162 Economy fare 中的 Book，记录预订页日期。
5. 作对照：重新搜索，在结果页选择 7 月 22 日后点击 Update results，核对当天库存。

## 预期行为与实际行为

预期：旧卡片保留其 7 月 21 日身份，或刷新/阻止过时选择；不能无声构造另一天的航班。

实际：打开 JD5162、Chengdu → Guangzhou、2026-07-22 的预订页；正常刷新 7 月 22 日只显示 CZ3401。三次复现一致。测试止于预订页，不声称实际出票。

分析：输入中的待提交日期覆盖了已显示卡片所属日期，打破航班身份的一致性。

## 证据与运行命令

旧列表与新输入同时存在：

![标题仍是 7 月 21 日，输入已改为 22 日，JD5162 仍可预订](assets/stale-booking-date-before.png)

进入预订后的错误组合：

![JD5162 预订页显示 7 月 22 日](assets/stale-booking-date-actual.png)

正常更新的库存对照：

![7 月 22 日正常结果只有 CZ3401](assets/stale-booking-date-control.png)

结果见 [results.json](assets/results.json) 的 `stale-booking-date`；自动化先建立库存对照，再执行旧卡片路径。

依赖见 [README](README.md#自动化复现)。在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case stale-booking-date --repeat 3
```
