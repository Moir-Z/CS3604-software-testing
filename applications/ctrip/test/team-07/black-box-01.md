# BB-07-01：修改出发日后保留更早的返程日

## 测试方法与设计依据

黑盒测试，使用日期边界分析与多步状态转换。

从合法往返组合“7 月 21 日出发、7 月 25 日返回”开始，再通过日期选择器把出发日改成返程日之后一天，即 7 月 26 日。输入均来自公开、可点击的日期按钮，不手工伪造 URL、字段值或存储。

观察已有日期约束是否在另一字段变化后仍成立，不对系统采用清空、调整日期或显示校验提示等具体修复方式作要求。

## 需求依据

[requirements.yaml](../../requirements/requirements.yaml) 的 **REQ-2.3 Choose valid journey dates**：

- `Add return` 进入 Round trip，7 月 21 日出发、7 月 25 日返回显示四天。
- 早于出发日的返程日期不可选择，示例为出发 7 月 21 日时禁用返程 7 月 20 日。

本用例将同一“返程不得早于出发”的日期关系应用于已选返程后修改出发的路径。失败判定是系统无任何可见校验地保留逆序日期并显示负行程天数；不要求未规定的往返航班库存或支付流程。

## 与已有测试的区别

[REQ-2.3.spec.ts](../baseline/REQ-2.3.spec.ts) 已有：初次选择出发日期、禁用过去日期、首次选择合法返程以及初次返程日历中禁用较早日期。

没有覆盖“先选好返程 → 再把出发改到返程之后”的状态转换。本用例也不是再次点击已经禁用的返程按钮。

## 前置条件与测试数据

1. 启动 Ctrip，在新浏览器无痕上下文打开首页，保持未登录。
2. 应用业务日期为需求规定的 2026-07-19；Origin/Destination 保持默认即可。
3. 使用 Departure date、Add return 和日历按钮完成所有日期选择。

## 手工复现步骤

1. 点击 Departure date，在 Select departure date 日历点击 `2026-07-21`。
2. 点击 Add return，在 Select return date 日历点击 `2026-07-25`。
3. 确认 Round trip 已选择，Return date 为 `2026-07-25`，显示 `4 days`，这是合法状态对照。
4. 再点 Departure date，在其日历点击可用的 `2026-07-26`。
5. 观察 Departure date、Return date、行程天数和可见校验提示。

## 预期与实际

| 项目 | 预期 | 实际 |
| --- | --- | --- |
| 日期关系 | 保持返程不早于出发，或明确提示当前组合无效 | 出发 `2026-07-26`，返程仍为 `2026-07-25` |
| 行程状态 | 不将逆序日期默认为正常可用的往返组合 | 直接显示 `-1 days` |
| 可见校验 | 若保留待纠正的无效输入，应有校验提示 | 没有 alert |

独立浏览器上下文重复三次，均得到上述同一逆序日期和负天数。

## 证据与自动化

- [修改前的合法组合](assets/black-box-01-before.png)：7 月 21 日 → 7 月 25 日，`4 days`。
- [修改后的实际结果](assets/black-box-01-actual.png)：7 月 26 日 → 7 月 25 日，`-1 days`。
- [三次结果](assets/results.json)：筛选 `case = return-date`。
- [复现脚本](scripts/reproduce.cjs)：依赖与环境变量见 [README](README.md)。仓库根目录命令：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case return-date --repeat 3
```

当前实现预期退出码为 1。脚本将清空或调整日期、以及出现明确校验提示均视为满足约束的可接受结果，不绑定一种特定交互设计。
