# 月历接受已过去的出发日

**需求和方法**　[REQ-2.3](../../requirements/requirements.yaml#L824) 和 [REQ-2.8](../../requirements/requirements.yaml#L1081) 定义固定业务日期和两个选日入口。黑盒对照测试在两个入口使用同一条航线和同一日期，检查过去日期能否被用作搜索条件。

**复现步骤**

1. 匿名打开首页，展开 Departure date。业务日期为 2026-07-19，确认 2026-07-18 按钮已禁用，关闭日历。
2. 保留默认的成都至广州、7 月 21 日，点击 Search flights。
3. 在结果页点击 More dates，在 Monthly fares 中点击 2026-07-18。观察弹窗、搜索日期及结果。

**预期**　首页已经禁用的过去日期，在以月历更改同一搜索的出发日时也应无法提交。

**实测**　月历允许点击 7 月 18 日，随即关闭。结果页将 Departure date 和标题更新为 7 月 18 日，并显示 No flights found。

**新增覆盖**　[首页日期基线](../baseline/REQ-2.3.spec.ts)检查过去日期，[月历基线](../baseline/REQ-2.8.spec.ts)检查未来日期和价格。这里检查同一日期规则是否覆盖月历入口。

### 截图

**图 1　步骤 1，首页日历。** 观察 18 日与相邻的 19 日。浏览器读取到 18 日按钮为禁用状态。

![首页 7 月日历中 18 日禁用，19 日可选](assets/calendar-home-disabled.png)

**图 2　步骤 3，同一天出现在 Monthly fares 中。** 左上角的 2026-07-18 按钮可点击。

![结果页月历中的 7 月 18 日按钮](assets/monthly-past-enabled.png)

**图 3　点击后的结果。** Departure date 变为 2026-07-18，页面显示 No flights found。该画面证明过去日期已被实际用于查询。

![结果标题和出发日期均为 2026-07-18](assets/monthly-past-result.png)

两轮记录中，`home_2026_07_18_disabled` 和 `monthly_2026_07_18_enabled` 均为 `true`。[浏览器实测记录](assets/browser-observations.json)
