# WB-07-05：新支付订单没有进入待报销列表

## 测试方法与设计依据

白盒生命周期与分支测试。[backend/app.py](../../backend/app.py) 的 orders.create 未初始化 voucher_status，orders.pay 也未设置它；vouchers.list 在判断已付款及付款日期之前跳过 `voucher_status is None`。通过 UI 创建并支付新单，再与同账号相同资格的种子单比较。

## 需求依据

[REQ-8.3](../../requirements/requirements.yaml) 要求 Pending vouchers 显示已付、符合资格且未申请凭证的订单；对照单 `CTRIP20260721005` 在业务日 7 月 19 日付款、7 月 21 日出行。REQ-3.9 定义 Alipay 模拟支付。

不要求未规定的凭证申请、下载或物流流程。

## 与已有测试的区别

[REQ-8.3 baseline](../baseline/REQ-8.3.spec.ts) 读取预置订单，没有执行创建和支付。本用例按新单号检查可见内容，区分订单缺失与 baseline 已涉及的 Record 语义标记问题。

## 前置条件与复现步骤

启动 Ctrip，使用新浏览器会话。账号 `ctrip_voucher_pending@example.com` / `Travel1234`，业务日期固定 2026-07-19；付款只在教学应用中模拟。

1. 登录后 More services → Reimbursement vouchers → Pending，确认对照单 CTRIP20260721005 可见。
2. 点 Home，搜索 Chengdu → Guangzhou、2026-07-21；JD5162 → Show fares → Economy fare → Book。
3. Full name 填 Wang Wu，ID number 填 `110101199001011237`，Contact mobile 填 `13800000014`；勾选条款后 Submit order。
4. Payment 中选择 Alipay，点击 Pay now，确认 Payment successful 并记下新单号。
5. 再进入 Reimbursement vouchers → Pending，查找新单号。
6. 点击 View more orders from the past year，再次检查。

## 预期行为与实际行为

预期：新单与同账号、同航班、同路线、同出行日及付款日的对照单均可在 Pending 找到。

实际：第一轮新单 CTRIP20260719790 已支付，但只显示对照单；展开历史后仍缺失。另两轮新单 CTRIP20260719736、CTRIP20260719570 同样缺失。

分析：NULL 状态被过早跳过，使新单无法进入资格判断。对照单仍可见，排除了所有者、未付款或必须出行结束等解释。

## 证据与运行命令

相同账号的合格种子单：

![Pending 中可见对照单 CTRIP20260721005](assets/paid-voucher-control.png)

新单已成功付款：

![Payment successful 与新单号同时显示](assets/paid-voucher-before.png)

待报销列表缺失新单：

![展开历史后仍只有对照单](assets/paid-voucher-actual.png)

每轮以实际生成的新单号核对，见 [results.json](assets/results.json) 的 `paid-voucher`。脚本通过 UI 追加教学订单，不修改种子单或直接编辑数据库。

依赖见 [README](README.md#自动化复现)。在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case paid-voucher --repeat 3
```
