# 新订单支付成功后未进入待报销列表

## 测试方法与设计依据

白盒测试。`backend/app.py` 的 `orders.create` 未给新单设置 `voucher_status`，`orders.pay` 写入已支付状态和付款日期时也未设置该字段。随后，`vouchers.list` 在判断付款日期前就跳过 `voucher_status is None` 的记录。用同账号里已知符合条件的预置订单作为对照，通过页面创建并支付一张同类订单，覆盖这个分支。[创建订单](../../backend/app.py#L509) · [模拟支付](../../backend/app.py#L536) · [凭证筛选](../../backend/app.py#L630)

## 需求依据

REQ-8.3 要求 **Pending vouchers** 列出符合资格、已付款且未申请凭证的订单。需求中的对照订单 `CTRIP20260721005` 付款日为 2026-07-19，出行日为 2026-07-21。新订单在同一账号下购买同一航班、同一出行日，并在同一业务日期完成模拟支付，且没有提交报销申请。REQ-3.9 规定了通过 **Alipay** 模拟支付的操作。[REQ-8.3](../../requirements/requirements.yaml#L3858) · [对照订单场景](../../requirements/requirements.yaml#L3880) · [REQ-3.9](../../requirements/requirements.yaml#L1799)

## 与已有测试的区别

REQ-8.3 的基线读取预置的合格订单，检查最近订单、历史订单和空列表。本用例从网页新建并支付订单，再检查该订单是否出现在同一账号的待报销列表。[REQ-8.3 基线](../baseline/REQ-8.3.spec.ts)

## 前置条件与复现步骤

按[启动说明](README.md#测试环境)打开 Ctrip。使用教学账号 `ctrip_voucher_pending@example.com`，密码 `Travel1234`。所有付款均在教学系统里模拟。

1. 登录后，点击 **More services → Reimbursement vouchers → Pending**。确认可见对照订单 `CTRIP20260721005`。
2. 从面包屑导航点 **Home** 返回首页。搜索 **Chengdu → Guangzhou**，去程为 **2026-07-21**。在 **Flight JD5162** 中点击 **Show fares**，再在 **Economy fare** 中点击 **Book**。
3. 填写 **Full name** 为 `Wang Wu`、**ID number** 为课程测试号码 `110101199001011237`、**Contact mobile** 为 `13800000014`，勾选 **Agree to booking terms**，点击 **Submit order**。
4. 在支付页选择 **Alipay** 并点击 **Pay now**。确认 **Payment successful**，记下本次新生成的订单号。
5. 返回 **More services → Reimbursement vouchers → Pending**，查找新订单号。再点击 **View more orders from the past year**，重新查看列表。

## 预期行为

新订单与对照订单应同时出现在 **Pending vouchers** 中。新订单于业务当天付款，属于当前账号，而且没有报销申请。

## 实际行为

支付成功页显示新单号（截图中为 `CTRIP20260719226`）。**Pending vouchers** 里只有对照订单 `CTRIP20260721005`。展开历史订单后，仍找不到新订单。

## 证据

![新订单支付成功，订单号为 CTRIP20260719226](assets/04-paid-order.png)

![待报销列表只有预置的对照订单 CTRIP20260721005](assets/04-new-paid-voucher.png)
