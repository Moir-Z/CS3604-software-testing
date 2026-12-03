# WB-07-05：新支付订单被待报销列表跳过

## 测试方法与设计依据

白盒状态转换与分支测试。来源为 `team-07/ctrip-tests` 的 `white-box-02.md`，为避免覆盖本地倒计时测试而另存为本文件。

[backend/app.py](../../backend/app.py) 的 `orders.create` 未初始化新单 `voucher_status`；`orders.pay` 写入 Paid 和付款日期时仍未设置它；`vouchers.list` 在检查已付款及付款日期之前，对 `voucher_status is None` 的记录直接 continue。以同一账号中符合相同业务条件的种子订单作对照，选择“从网页创建并付款”的实际生命周期路径。

## 需求依据

[requirements.yaml](../../requirements/requirements.yaml) 的 **REQ-8.3** 要求 Pending vouchers 显示已付、符合资格且未申请凭证的订单；对照 `CTRIP20260721005` 在业务日 7 月 19 日付款，7 月 21 日出行。**REQ-3.9** 规定 Alipay 模拟支付。

新订单与对照使用相同账号、JD5162、路线、出行日和付款日，没有报销申请。测试不要求实现尚未规定的发票申请、下载或物流流程。

## 与已有测试的区别

[REQ-8.3 baseline](../baseline/REQ-8.3.spec.ts) 读取预置的当前、历史及空列表，没有从创建、支付走到 Pending。该基线的两个非空用例目前另有 Record 语义标记失败；本例通过可见订单号检查列表内容，避免把“记录缺少命名”与“订单根本不显示”混成同一问题，详见 [综合分析](ANALYSIS.md#原始-baseline-的三处失败)。

## 前置条件与复现步骤

教学账号 `ctrip_voucher_pending@example.com` / `Travel1234`，新浏览器上下文，业务日期固定 2026-07-19。所有支付均在本地教学应用内模拟。

1. 登录后打开 More services → Reimbursement vouchers → Pending，确认可见 `CTRIP20260721005`。
2. 点 Home 回首页，搜索 Chengdu → Guangzhou、2026-07-21；JD5162 → Show fares → Economy fare → Book。
3. Full name 填 Wang Wu，ID number 填 `110101199001011237`，Contact mobile 填 `13800000014`，勾选条款后 Submit order。
4. 在 Payment 选 Alipay 并 Pay now；确认 Payment successful，记录本次生成的订单号。
5. 再打开 Reimbursement vouchers → Pending，搜索该新单号。
6. 点击 View more orders from the past year，再次检查。每轮使用新生成的编号，不复用上一轮新单。

## 预期行为与实际行为

预期：新单与相同资格的对照单都可在 Pending vouchers 中找到。

实际：第一轮新单 `CTRIP20260719790` 已显示 Payment successful，但列表只有对照 `CTRIP20260721005`；展开历史后仍缺失。第二轮 `CTRIP20260719736`、第三轮 `CTRIP20260719570` 也缺失，三轮独立复现。

## 截图与分析

**图 1：同账号种子订单对照。** 已付款、尚未出行的 JD5162 可出现在 Pending，排除必须旅行完成后才能进入 Pending 的解释。

![同账号存在符合资格的对照订单](assets/paid-voucher-control.png)

**图 2：新单付款证据。** Payment successful 与新生成编号同时显示。

![新订单支付成功并显示其编号](assets/paid-voucher-before.png)

**图 3：相同账号下的新单缺失。** 扩展历史后仍只有种子单；JSON 同时记录 `initiallyListed=false`、`listedAfterHistory=false` 和 `seedListed=true`。

![新支付订单不在 Pending vouchers 中](assets/paid-voucher-actual.png)

[原分支的付款截图](assets/04-paid-order.png) 与 [原分支的待报销截图](assets/04-new-paid-voucher.png) 保留。缺陷由 NULL 状态被提前排除造成，不是未登录、未支付或搜索了别人的订单。

## 自动化与证据

配置依赖后执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case paid-voucher --repeat 3
```

新证据见 [integrated-results.json](assets/integrated-results.json) 的 `paid-voucher`；当前实现返回 1。脚本只通过 UI 追加自己的教学订单，不修改种子单，也不直接编辑数据库。依赖见 [README](README.md#运行自动化)。
