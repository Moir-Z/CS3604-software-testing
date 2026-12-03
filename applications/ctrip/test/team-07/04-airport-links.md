# 重庆和长春链接都打开北京机场

**需求和方法**　[REQ-9.2](../../requirements/requirements.yaml#L4024) 指定 C 索引包含成都、重庆和长春三个城市链接。根据链接所标城市检查目的地，不假定未规定的机场名称或设施。[目录实现](../../frontend/pages-services.js#L313)的 `DOMESTIC_CITIES.C` 把重庆和长春的目的地都设为 `beijing`。以成都市链接作对照。

**复现步骤**

1. 匿名打开首页，依次点击 Flights、More services、Airport guide。
2. 在 Domestic airports 中选 C，点击 Chongqing，记录详情页标题和所在城市。
3. 回到首页，重复以上步骤，分别选择 Changchun 和 Chengdu。

| 点击的链接 | 实际打开的详情页 |
| --- | --- |
| Chongqing | Beijing Capital Airport，位置 Beijing |
| Changchun | Beijing Capital Airport，位置 Beijing |
| Chengdu（对照） | Chengdu Tianfu Airport，位置 Chengdu |

**预期**　点击城市链接后，目的地应与链接标注的城市相符。需求明确列出三个链接，具体的重庆或长春详情页内容由此处的链接语义推断。

**新增覆盖**　[已有基线](../baseline/REQ-9.2.spec.ts)检查三个链接是否可见。本例继续点击，核对详情页身份。两条错误链接合并记录为一个问题。

### 截图

**图 1　步骤 2，点击前。** 在字母 C 的索引中可以看到 Chengdu、Chongqing、Changchun 三个独立链接。

![C 索引中的成都、重庆、长春三个链接](assets/airport-index.png)

**图 2　点击重庆后的页面。** 标题为 Beijing Capital Airport，Location 为 Beijing。另一次独立操作中，长春链接也打开同一页面。两次点击的源链接、目标路由和详情页标题均已记录。[逐次跳转记录](assets/browser-observations.json)

![点击重庆后的页面显示北京首都机场及北京位置](assets/airport-wrong-city.png)

**图 3　步骤 3，成都对照。** 从同一目录点击 Chengdu，标题为 Chengdu Tianfu Airport，Location 为 Chengdu。

![从相同入口点击成都后打开成都天府机场](assets/airport-control.png)
