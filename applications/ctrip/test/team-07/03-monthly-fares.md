# BB-07-03：月历入口接受过去的出发日期

## 测试方法与设计依据

黑盒边界值与入口一致性测试。以业务当天 2026-07-19 的前一天为输入，比较首页日历与结果页 Monthly fares 两个公开入口。来源为 `codex/ctrip-requirement-tests` 的 `03-monthly-fares.md`。

## 需求依据

[requirements.yaml](../../requirements/requirements.yaml) 的 **REQ-2.3** 明确禁用 2026-07-18；**REQ-2.8** 提供用月历更改同一出发日期的入口。固定业务日期为 2026-07-19，而不是运行电脑的实际日期。

将同一出发日期规则用于另一个选日入口；不把“无航班”本身当作缺陷。

## 与已有测试的区别

[REQ-2.3 baseline](../baseline/REQ-2.3.spec.ts) 只检查首页过去日期；[REQ-2.8 baseline](../baseline/REQ-2.8.spec.ts) 在月历中检查未来日期、票价和下一周。新增“过去一天 + 月历入口”的组合。

## 前置条件与复现步骤

新建未登录浏览器会话，打开本地 Ctrip 首页。默认路线为 Chengdu → Guangzhou。

1. 展开首页 Departure date，确认 2026-07-18 已禁用，关闭日期选择器。
2. 保留 2026-07-21，点击 Search flights。
3. 在结果页点击 More dates，打开 Monthly fares。
4. 检查 2026-07-18 是否可点击；若可点击，点击并观察 Departure date 和结果标题。

## 预期行为与实际行为

预期：早于业务日期的 7 月 18 日不能从月历作为有效出发日期提交。实现可以禁用或拒绝选择，不要求固定提示措辞。

实际：首页 7 月 18 日禁用；月历中的同一天可点击，点击后弹窗关闭、搜索条件和结果标题都变为 2026-07-18，并显示 No flights found。来源分支两轮与整合环境三轮均有相同观测。

## 截图与分析

**图 1：首页对照。** 7 月 18 日禁用，19 日可选；DOM 观测中的 `homePastDisabled` 为 true。

![首页日历禁止选择 7 月 18 日](assets/monthly-past-date-control.png)

**图 2：相同日期进入月历。** 月历按钮可用，`monthlyPastEnabled` 为 true。

![Monthly fares 中的 7 月 18 日仍可点击](assets/monthly-past-date-before.png)

**图 3：过去日期已用于搜索。** 日期字段和标题均为 7 月 18 日。失败依据是日期约束被绕过，空列表只是查询已发生的证据。

![月历实际提交了过去的出发日期](assets/monthly-past-date-actual.png)

## 白盒补充分析

[pages-flights.js](../../frontend/pages-flights.js) 的 `openMonthlyFares` 为 7 月 18 日起的日期无条件生成按钮并绑定跳转；首页使用 [ui.js](../../frontend/ui.js) 的 `calendarPopover`，通过 `minDate` 禁用过去日期。两个入口的校验覆盖不一致。

## 自动化与原始证据

配置依赖后，在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case monthly-past-date --repeat 3
```

结果见 [integrated-results.json](assets/integrated-results.json)。原始 [首页截图片段](assets/calendar-home-disabled.png)、[月历截图](assets/monthly-past-enabled.png)、[结果截图](assets/monthly-past-result.png) 与 [两轮观察记录](assets/browser-observations.json) 保留。依赖见 [README](README.md#运行自动化)。
