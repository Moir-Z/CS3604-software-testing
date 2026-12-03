# BB-07-01：修改出发日期后保留无效返程

## 测试方法与设计依据

黑盒边界值与状态转换测试。先建立合法往返日期，再把出发日移到已选返程日之后，检查日期约束是否保持。

## 需求依据

[REQ-2.3](../../requirements/requirements.yaml) 规定有效往返日期，并禁用早于出发日的返程选择。合法的 7 月 21 日出发、25 日返回显示四天。

## 与已有测试的区别

[REQ-2.3 baseline](../baseline/REQ-2.3.spec.ts) 先固定出发日，再检查返程选择器；本用例在返程已选后重新修改出发日。

## 前置条件与复现步骤

启动 Ctrip，使用新的未登录浏览器会话，业务日期为 2026-07-19。

1. 首页点击 Departure date，选择 2026-07-21。
2. 点击 Add return，选择 2026-07-25，确认显示 4 days。
3. 再次打开 Departure date，选择可用的 2026-07-26。
4. 检查两项日期、行程天数和校验提示。

## 预期行为与实际行为

预期：返程不早于出发；若保留待纠正的无效组合，应明确反馈。清空、调整日期或提示校验均可，不限定修复方式。

实际：出发变为 2026-07-26，返程仍为 2026-07-25，显示 -1 days，没有 alert。三次复现结果一致。

分析：[pages-core.js](../../frontend/pages-core.js) 更新 `quickState.depart` 时没有重检已有的 `ret`。仅在打开返程日历时限制可选日期，无法覆盖反向编辑出发日的路径。

## 证据与运行命令

合法组合：

![7 月 21 日出发、25 日返回，显示 4 days](assets/return-date-before.png)

修改出发日后的组合：

![7 月 26 日出发、25 日返回，显示 -1 days](assets/return-date-actual.png)

两张图只改变出发日期，证明已有返程未被重新校验。记录见 [results.json](assets/results.json) 的 `return-date`。

按 [README](README.md#自动化复现) 配置依赖后，在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case return-date --repeat 3
```
