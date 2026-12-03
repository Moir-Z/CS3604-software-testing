# 从旧票价卡进入新日期的预订页

**需求和方法**　[REQ-2.7](../../requirements/requirements.yaml#L1048) 和 [REQ-2.12](../../requirements/requirements.yaml#L1267) 要求更新搜索结果并在预订时保留选中航班的日期。白盒检查发现，[日历回调](../../frontend/pages-flights.js#L74)立即写入 `view.date`。[Book 按钮的点击处理](../../frontend/pages-flights.js#L255)从旧列表读取航班，再从 `view.date` 读取日期。测试在这两次读取之间更改日期。

**复现步骤**

1. 匿名打开首页，保留默认的成都至广州、2026-07-21，点击 Search flights。
2. 在 JD5162 下点击 Show fares，保持 Economy fare 展开。
3. 点结果页顶部的 Departure date，在弹出的日历中选 2026-07-22。跳过 Update results，直接点击刚展开的 JD5162 卡片里的 Book。
4. 作对照，重新打开首页并重复搜索，在结果页选 2026-07-22 后点击 Update results。核对列表中的航班号。

**预期**　预订页应对应一条真实的当日库存。保留旧票价卡时，JD5162 对应 7 月 21 日。如果先按新日期刷新列表，7 月 22 日只有 CZ3401。

**实测**　预订页显示 `JD5162 · Chengdu → Guangzhou · 2026-07-22 · Economy`。对照查询在 7 月 22 日只列出 CZ3401。测试止于预订页。

**新增覆盖**　[更新日期基线](../baseline/REQ-2.7.spec.ts)每次先点 Update results，[预订基线](../baseline/REQ-2.12.spec.ts)保持原日期直接预订。本例覆盖展开票价、改日期、直接预订的组合。

### 截图

**图 1　步骤 3，点击 Book 前。** 结果标题仍是 7 月 21 日，Departure date 已改为 7 月 22 日，下方的 JD5162 票价卡仍可预订。

![搜索日期已改为 7 月 22 日，JD5162 的 Economy fare 仍展开](assets/booking-fare.png)

**图 2　步骤 3，进入预订页。** 读取 Book flight 下方同一行的航班号、航线和日期。

![预订页显示 JD5162、成都至广州、2026-07-22](assets/booking-wrong-date.png)

**图 3　步骤 4，对照查询。** 用 Update results 查询同一路线和同一天，航班列表只有 CZ3401。

![7 月 22 日正常查询只列出 CZ3401](assets/booking-control.png)
