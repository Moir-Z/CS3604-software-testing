# BB-07-02：重庆与长春机场链接跳转到北京

## 测试方法与设计依据

黑盒导航身份检查，辅以白盒映射分析。合并 `team-07/ctrip-tests` 的 `black-box-02.md` 和 `codex/ctrip-requirement-tests` 的 `04-airport-links.md`，两条错误链接合并计为一个问题。

## 需求依据与解释边界

[requirements.yaml](../../requirements/requirements.yaml) 的 **REQ-9.2** 要求国内机场 C 索引展示 Chengdu、Chongqing、Changchun 链接；**REQ-9.3** 规定北京首都机场概览及其城市身份。

**明确事实**：点击重庆或长春都进入北京详情。**预期的推导**：城市链接应打开其标注城市的机场。需求没有给重庆或长春机场的具体详情，因此本用例不要求某个未规定的机场名称、跑道数、天气或设施；城市身份一致性来自链接语义。此解释需由课程评审确认，不表述为已实测独立参考系统的结论。

## 与已有测试的区别

[REQ-9.2 baseline](../baseline/REQ-9.2.spec.ts) 只查城市链接可见性；[REQ-9.3 baseline](../baseline/REQ-9.3.spec.ts) 从热门机场打开北京。新增点击城市链接后核对目标身份，并以相同索引中的成都作正确路径对照。

## 前置条件与复现步骤

新的未登录浏览器会话；无需修改数据。应用启动见 [README](README.md#启动应用)。

1. 首页依次点击 Flights、More services、Airport guide；也可直接从 More services 打开 Airport guide。
2. Domestic airports → C → Chengdu，确认进入 Chengdu Tianfu Airport，Location 为 Chengdu。
3. 返回 Airport guide，再选择 C → Chongqing，记录标题、Location 和 URL。
4. 返回索引，重复 C → Changchun。

## 预期行为与实际行为

| 链接 | 按链接语义推导的城市 | 实际标题 | 实际 Location |
| --- | --- | --- | --- |
| Chengdu（对照） | Chengdu | Chengdu Tianfu Airport | Chengdu |
| Chongqing | Chongqing | Beijing Capital Airport | Beijing |
| Changchun | Changchun | Beijing Capital Airport | Beijing |

整合环境的三轮均复现两条错误跳转。

## 白盒分析

[pages-services.js](../../frontend/pages-services.js) 的 `DOMESTIC_CITIES.C` 将 Chongqing 和 Changchun 都映射为 `beijing`。目录渲染把此 ID 拼入 `#/airports/<id>`，详情渲染再按 ID 取北京数据。问题在点击前的链接目标中已经存在，不是详情页误读标题。

## 截图与分析

**图 1：可点击的城市索引。** 三个城市是独立链接，排除用户选错热门机场的情况。

![C 索引中的成都、重庆、长春链接](assets/airport-misrouting-before.png)

**图 2：点击重庆后的北京身份。** 标题与 Location 都显示北京。

![重庆链接打开北京首都机场](assets/airport-misrouting-actual.png)

**图 3：长春复现同一映射问题。** 逐条点击记录见 JSON，不把两个城市重复计作两条缺陷。

![长春链接也打开北京首都机场](assets/airport-misrouting-changchun.png)

**图 4：同入口的成都对照。** 同一目录可正确打开成都，说明验证方式能够区分不同城市。

![成都链接打开成都天府机场](assets/airport-misrouting-control.png)

## 自动化与原始证据

配置依赖后执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case airport-misrouting --repeat 3
```

新记录见 [integrated-results.json](assets/integrated-results.json)。两个分支的原始 [目录截图](assets/airport-index.png)、[错误跳转截图](assets/airport-wrong-city.png)、[成都对照](assets/airport-control.png)、[重庆点击前](assets/02-airport-link.png)、[重庆点击后](assets/02-airport-destination.png) 和 [两轮记录](assets/browser-observations.json) 全部保留。依赖见 [README](README.md#运行自动化)。
