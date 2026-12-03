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

## 三个来源的合并与截图分析

本问题同时存在于本地测试、`codex/ctrip-requirement-tests/02-round-trip.md` 和 `team-07/ctrip-tests/black-box-01.md`，合并后只计一条。整合环境再次复验 3/3，记录见 [integrated-results.json](assets/integrated-results.json) 的 `return-date`。

**合法状态对照：** 同一表单中，21 日出发、25 日返回显示 4 days。

![变更前的合法往返日期](assets/return-date-before.png)

**只改变出发日期：** 去程变为 26 日，但返程仍是 25 日，直接计算出 -1 days，没有可见校验提示。

![修改出发日期后出现逆序行程](assets/return-date-actual.png)

**另一个分支记录的提交结果：** 原始路径点击 Search flights 后进入 7 月 26 日结果页，没有在提交时阻止该组合。此图来自该分支的 Edge 复验，不冒充本次 Chromium 三轮中的额外操作。

![原分支点击搜索后仍进入 7 月 26 日结果](assets/round-trip-result.png)

[另一分支的独立截图](assets/01-return-date.png) 也保留。根因是出发日期更新只修改 `quickState.depart`，没有重新校验已选 `ret`；日期关系仅在打开返程日历时限制可点按钮，因此反过来编辑出发日期会绕过它。
