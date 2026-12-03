# WB-07-03：旧票价卡混入新搜索日期

## 测试方法与设计依据

白盒测试，检查“显示中的航班身份”与“尚未提交的搜索表单状态”被混用的路径。来源为 `codex/ctrip-requirement-tests` 的 `01-booking-date.md`。

[pages-flights.js](../../frontend/pages-flights.js) 的出发日期选择回调立即改变 `view.date`，但航班列表只在 Update results 后刷新。旧列表的 Book 回调从旧 `items` 取航班，却从已修改的 `view.date` 取日期。因此一个 7 月 21 日 JD5162 票价卡能构成“JD5162 + 7 月 22 日”的新身份。

## 需求依据

[requirements.yaml](../../requirements/requirements.yaml) 的 **REQ-2.7** 规定更新日期后刷新结果，**REQ-2.12** 规定预订保留所选航班的路线、日期与票价；航班身份包括路线、日期和数据集。发布库存中，7 月 22 日仅有 CZ3401。

不要求支持未发布航班，也不要求某种特定修复。核心是不应把旧卡片无声地改造成另一天的航班。

## 与已有测试的区别

[REQ-2.7 baseline](../baseline/REQ-2.7.spec.ts) 选择日期后立即 Update results；[REQ-2.12 baseline](../baseline/REQ-2.12.spec.ts) 不改变日期直接 Book。新增“展开旧票价 → 修改日期但不刷新 → 点击旧 Book”的交叉路径。

## 前置条件与复现步骤

使用新的未登录浏览器会话，业务日期 2026-07-19，应用启动见 [README](README.md#启动应用)。

1. 首页保留 Chengdu → Guangzhou、2026-07-21，点击 Search flights。
2. 在 Flight JD5162 中点 Show fares，保持 Economy fare 展开。
3. 点击顶部 Departure date，选择 2026-07-22；**不要点 Update results**。
4. 点击仍然显示的 JD5162 Economy fare 内的 Book，记录预订页航班号和日期。
5. 另作对照：从首页重新搜索，在结果页选择 7 月 22 日后点击 Update results，观察真实当日库存。

自动化先建立第 5 步的库存对照，再回到首页执行缺陷路径；两条路径都通过公开 UI 完成。

## 预期行为与实际行为

| 观察 | 预期 | 实际 |
| --- | --- | --- |
| 点击旧卡片 Book | 保留该卡片所属 7 月 21 日身份，或刷新/阻止过时选择 | 打开 JD5162、Chengdu → Guangzhou、2026-07-22 的预订页 |
| 正常更新 7 月 22 日 | 只列出 CZ3401 | 正常，只列出 CZ3401 |

来源分支保留两轮观测；整合环境重新独立复现 3/3。测试止于预订页，不声称实际出票成功。

## 截图与分析

**图 1：旧列表与新输入并存。** 结果标题仍是 7 月 21 日，日期字段已改为 7 月 22 日，JD5162 的 Economy fare 仍然展开。

![修改了输入日期但未刷新，旧 JD5162 票价卡仍可点击](assets/stale-booking-date-before.png)

**图 2：错误组合传入预订。** 同一行同时显示 JD5162 与 2026-07-22，说明提交时混用了两个状态来源。

![旧票价卡打开 JD5162 的 7 月 22 日预订页](assets/stale-booking-date-actual.png)

**图 3：当日库存对照。** 正常刷新 7 月 22 日仅显示 CZ3401，排除“JD5162 本来就在这一天有库存”的解释。

![正常查询 7 月 22 日只显示 CZ3401](assets/stale-booking-date-control.png)

## 自动化与原始证据

依赖和环境变量见 [README](README.md#运行自动化)。在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case stale-booking-date --repeat 3
```

当前实现返回 1。新记录见 [integrated-results.json](assets/integrated-results.json) 的 `stale-booking-date`。原始分支的 [booking-fare.png](assets/booking-fare.png)、[booking-wrong-date.png](assets/booking-wrong-date.png)、[booking-control.png](assets/booking-control.png) 和 [两轮观察记录](assets/browser-observations.json) 均保留。
