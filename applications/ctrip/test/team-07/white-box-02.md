# WB-07-02：切换订单标签使支付倒计时回涨

## 测试方法与设计依据

白盒测试，针对列表筛选触发重绘时计时起点与缓存剩余时长的组合。

[frontend/pages-account.js](../../frontend/pages-account.js) 中 `renderOrders`：

- 第 783–789 行的 `load` 获取 `orders.list` 后把结果保存在 `records`。
- 第 798–836 行的 `renderList` 使用缓存的 `order.remaining_seconds` 重建计时控件；第 818 行在每次重绘时重新执行 `const started = Date.now()`。
- 第 821–824 行按缓存时长减去“本次重绘后”的时间，而不是减去获取数据后的累计时间。
- 第 838–843 行的标签切换会直接调用 `renderList`，但没有刷新 `records` 中的剩余时间。

选择“先实际等待，再在仍包含同一订单的标签间切换”的路径；如果立即切换而不等待，错误可能被秒数精度掩盖。

## 需求依据

[requirements.yaml](../../requirements/requirements.yaml)：

- **REQ-4.2** 定义 All orders、Pending payment 等标签按生命周期筛选订单，并明确 `public countdowns use elapsed time`。
- **REQ-4.4** 规定待付款订单有递减的 Time remaining 以及支付到期提示；没有规定必须是某个固定有效时长。

同一个尚未付款或续期的订单，仅切换筛选标签不应增加其剩余支付时间。本用例不要求固定 30 分钟或 24 小时，不声称后端订单到期时间被修改。

## 与已有测试的区别

- [REQ-4.2.spec.ts](../baseline/REQ-4.2.spec.ts) 检查标签下订单集合、状态和操作，没有在等待后比较同一订单的倒计时。
- [REQ-4.4.spec.ts](../baseline/REQ-4.4.spec.ts) 在详情页观察计时递减，没有覆盖订单列表的筛选重绘路径。

本用例新增“真实时间流逝 + 列表重新渲染 + 同一业务身份”的组合。

## 前置条件与测试数据

1. 启动 Ctrip，使用新的浏览器上下文。
2. 需求自带账号：`ctrip_order_read@example.com` / `Travel1234`。
3. 该账号的订单 `CTRIP20260721001` 仍为 Pending payment，剩余时间超过 15 秒。
4. 保持浏览器时区 Asia/Shanghai。无需新建订单、支付、取消或修改数据库。

## 手工复现步骤

1. 首页 → Log in，输入上述账号和密码，勾选 Agree to terms 并登录。
2. My account → Orders，保持 All orders 标签。
3. 找到订单 **CTRIP20260721001**；只记录该卡片内 Time remaining，记为 T0。
4. 让真实时间经过至少 5 秒，确认倒计时降低；记录切换前的值 T1。
5. 点击 Pending payment 标签，找到同一个订单，立即记录其 Time remaining 为 T2。
6. 比较 T2 与 T1；不得把另一个订单的计时用于比较。

## 预期与实际

预期：T2 ≤ T1，筛选耗费的时间可以使它继续降低，但不能回涨。

三次实测值：

| 轮次 | 列表初值 T0 | 切换前 T1 | 切换后 T2 | 结果 |
| --- | --- | --- | --- | --- |
| 1 | 23:56:31 | 23:56:26 | 23:56:31 | 回涨 5 秒 |
| 2 | 23:56:23 | 23:56:18 | 23:56:23 | 回涨 5 秒 |
| 3 | 23:56:16 | 23:56:11 | 23:56:16 | 回涨 5 秒 |

时间取值随启动和复现时刻改变；判定使用同一轮的相对大小关系。未使用假时钟，未改变订单过期字段。

## 证据与自动化

- [标签切换前](assets/white-box-02-before.png)：All orders 中该订单为 `23:56:26`。
- [标签切换后](assets/white-box-02-actual.png)：Pending payment 中同一订单回到 `23:56:31`。
- [三次结果](assets/results.json)：筛选 `case = countdown-reset`；脚本观测 API 而不修改响应。
- [复现脚本](scripts/reproduce.cjs)：依赖和环境变量见 [README](README.md)。仓库根目录命令：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case countdown-reset --repeat 3
```

当前实现预期退出码为 1。若前置种子订单已不再待付款，脚本会以准备阶段错误退出，不会将它误报为缺陷复现。

## 整合后的截图与分析

初次本地提交表格与截图仍保留在上文；下面是三分支整合后的新观测，同样只等待真实流逝时间。

| 轮次 | 切换前 | 切换后 |
| --- | --- | --- |
| 1 | 23:09:04 | 23:09:09 |
| 2 | 23:08:53 | 23:08:58 |
| 3 | 23:08:42 | 23:08:47 |

**切换前：** 在 All orders 中等待 5 秒，记录订单 CTRIP20260721001 的值。

![标签切换前，同一订单的倒计时已降低](assets/countdown-reset-before.png)

**切换后：** Pending payment 中的同一业务编号回到缓存初值。两个截图的差异是标签筛选，未执行付款、续期或后台编辑。

![切换筛选标签后倒计时回涨](assets/countdown-reset-actual.png)

重绘重新设置 `started`，而缓存的 `remaining_seconds` 没有扣除此前已经经过的时间。该分析解释了为什么切换不会改变服务器过期时间，却能使界面计时回涨。新观测见 [integrated-results.json](assets/integrated-results.json) 的 `countdown-reset`。
