# WB-07-02：切换订单标签使支付倒计时增加

## 测试方法与设计依据

白盒重绘路径测试。[pages-account.js](../../frontend/pages-account.js) 的 `renderOrders` 将 orders.list 保存在 records；`renderList` 每次重新设置 `started = Date.now()`，却使用缓存的 `remaining_seconds`。标签切换再次调用该函数。

先等待真实时间再切换标签，检验重绘是否保留已流逝时间。

## 需求依据

[REQ-4.2](../../requirements/requirements.yaml) 定义订单标签并规定公开倒计时按 elapsed time 计算；REQ-4.4 要求剩余支付时间递减，没有规定固定有效期。

## 与已有测试的区别

[REQ-4.2 baseline](../baseline/REQ-4.2.spec.ts) 检查筛选后的订单集合；[REQ-4.4 baseline](../baseline/REQ-4.4.spec.ts) 在详情页观察递减。本用例检查列表等待后重新筛选同一订单的计时连续性。

## 前置条件与复现步骤

启动 Ctrip，使用新浏览器会话。账号 `ctrip_order_read@example.com` / `Travel1234`；种子订单 `CTRIP20260721001` 为 Pending payment，剩余时间大于 15 秒。

1. 登录并勾选条款，My account → Orders，保持 All orders。
2. 记录上述订单卡片的 Time remaining。
3. 等待真实时间至少 5 秒，确认计时降低，记录 T1。
4. 点击 Pending payment，立即记录同一编号的 Time remaining 为 T2。
5. 比较 T2 与 T1，不比较不同订单。

## 预期行为与实际行为

预期：T2 ≤ T1；筛选不会延长同一订单的支付时间。

实际：第一轮从 23:09:04 回到 23:09:09；三轮均回涨 5 秒。具体时值随运行时刻变化，判定使用同轮相对大小。

分析：重绘后的 elapsed 从零开始，而缓存剩余时长仍是取数时的值。因此界面回涨；不声称服务器过期字段被修改，也不要求固定 30 分钟或 24 小时。

## 证据与运行命令

标签切换前：

![同一订单已递减至 23:09:04](assets/countdown-reset-before.png)

标签切换后：

![同一订单回到 23:09:09](assets/countdown-reset-actual.png)

两个截图中的订单编号一致，只改变筛选标签。三轮实际值见 [results.json](assets/results.json) 的 `countdown-reset`。

依赖见 [README](README.md#自动化复现)。在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case countdown-reset --repeat 3
```
