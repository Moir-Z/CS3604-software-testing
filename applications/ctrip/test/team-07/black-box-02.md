# BB-07-02：重庆与长春机场链接打开北京详情

## 测试方法与设计依据

黑盒导航身份测试。点击城市链接后比较目标页的城市身份，以相同目录中的成都链接作为正确路径对照。

## 需求依据

[REQ-9.2](../../requirements/requirements.yaml) 列出 Chengdu、Chongqing、Changchun 三个城市链接；REQ-9.3 定义机场概览及城市身份。预期城市由链接标注推导；需求没有给重庆、长春机场的具体详情，因此不要求特定机场名称、跑道数或设施。

## 与已有测试的区别

[REQ-9.2 baseline](../baseline/REQ-9.2.spec.ts) 检查链接可见性；[REQ-9.3 baseline](../baseline/REQ-9.3.spec.ts) 从热门机场打开北京。本用例点击城市链接后检查实际目的地。

## 前置条件与复现步骤

启动 Ctrip，使用新的未登录浏览器会话，无需修改数据。

1. 首页点击 More services → Airport guide。
2. 在 Domestic airports 中点击 C，再点击 Chengdu，确认进入成都详情。
3. 返回 Airport guide，点击 C → Chongqing，记录标题与 Location。
4. 返回目录，点击 C → Changchun，记录相同信息。

## 预期行为与实际行为

按链接语义，目标城市应与所选城市相符。

| 所选链接 | 实际详情标题 | 实际 Location |
| --- | --- | --- |
| Chengdu | Chengdu Tianfu Airport | Chengdu |
| Chongqing | Beijing Capital Airport | Beijing |
| Changchun | Beijing Capital Airport | Beijing |

三次复现均得到上述结果。城市一致性的预期属于链接语义推导，需结合需求解释评审。

分析：[pages-services.js](../../frontend/pages-services.js) 的 `DOMESTIC_CITIES.C` 将 Chongqing、Changchun 都映射为 `beijing`，目录据此生成链接，详情页随后读取北京数据。

## 证据与运行命令

点击前的城市索引：

![C 索引中的三个城市链接](assets/airport-misrouting-before.png)

重庆与长春的实际目的地：

![重庆链接打开北京首都机场](assets/airport-misrouting-actual.png)

![长春链接也打开北京首都机场](assets/airport-misrouting-changchun.png)

同入口的成都对照：

![成都链接正确打开成都天府机场](assets/airport-misrouting-control.png)

JSON 同时记录点击城市、公开链接目标、最终 URL 和 Location，见 [results.json](assets/results.json) 的 `airport-misrouting`。

依赖见 [README](README.md#自动化复现)。在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case airport-misrouting --repeat 3
```
