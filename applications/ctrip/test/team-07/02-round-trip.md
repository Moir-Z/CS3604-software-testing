# 更改去程后出现负数行程

**需求和方法**　[REQ-2.3](../../requirements/requirements.yaml#L824) 将早于去程的日期列为无效返程。用黑盒状态转换测试，先建立合法往返行程，再把去程向后移一天，使其越过已选返程。

**复现步骤**

1. 匿名打开首页，保留 2026-07-21 的默认去程日期。
2. 点击 Add return，选择 2026-07-25。页面此时显示 `4 days`。
3. 重新打开 Departure date，选择 2026-07-26。读取去程、返程和行程天数，再点击 Search flights。

**预期**　往返行程应满足返程不早于去程。应用可以要求重选返程，也可以在提交时提示日期冲突。

**实测**　去程显示 7 月 26 日，返程仍为 7 月 25 日，页面显示 `-1 days`。点击 Search flights 后直接进入 7 月 26 日结果页。

**新增覆盖**　[已有测试](../baseline/REQ-2.3.spec.ts)先固定去程，再检查返程日历是否禁用更早的日期，本例反转最后一次编辑的字段。

### 截图

**图 1　步骤 2，合法行程。** 在 Round trip 下，21 日出发、25 日返回，页面显示 `4 days`。

![7 月 21 日至 25 日，行程四天](assets/round-trip-valid.png)

**图 2　步骤 3，仅修改去程。** 对照 Departure date、Return date 和返程框下方的天数。去程是 26 日，返程仍是 25 日，页面显示 `-1 days`。

![7 月 26 日出发、25 日返回，行程负一天](assets/round-trip-minus-one.png)

**图 3　点击 Search flights 后。** 页面进入 Flight results，标题和搜索条件均使用 7 月 26 日。

![倒置的往返日期仍能进入 7 月 26 日的搜索结果](assets/round-trip-result.png)
