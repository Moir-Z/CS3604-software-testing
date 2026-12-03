# WB-07-04：联系人校验提示显示在错误区域

## 测试方法与设计依据

白盒失败分支测试。[pages-flights.js](../../frontend/pages-flights.js) 创建 Contact information 内的 `#contact-error-host`，但 `!isValidPhone(booking.contact)` 分支把提示写入 `#submit-alert-host`。使用有效乘客资料和无效号码隔离此路径。

## 需求依据

[REQ-3.5](../../requirements/requirements.yaml) 指定 Contact information 为联系人校验区域，反馈与 Passenger details 分开；REQ-3.8 提供正常乘客资料和提交流程。

## 与已有测试的区别

[REQ-3.5 baseline](../baseline/REQ-3.5.spec.ts) 只检查替换为有效手机号后无提示。本用例进入失败分支并核对提示所属区域，不把它误报为接受了无效号码。

## 前置条件与复现步骤

启动 Ctrip，使用新浏览器会话。教学账号 `ctrip_user@example.com` / `Travel1234`。

1. 登录，搜索 Chengdu → Guangzhou、2026-07-21；JD5162 → Show fares → Economy fare → Book。
2. Passenger details 填 Full name 为 Wang Wu、ID number 为 `110101199001011237`。
3. 确认 Contact mobile 预填 `13800000010`；换成有效值 `13800000014` 并移开焦点，确认无提示。
4. 再改为十位 `1380000001`，勾选 Agree to booking terms，点击 Submit order。
5. 比较 Contact information 内和条款上方的提示。

## 预期行为与实际行为

预期：保留 Book flight，在指定的 Contact information 校验区反馈手机号无效。

实际：提示 Enter a valid contact mobile number 出现在条款上方；Contact information 与 Passenger details 内的 alert 均为空。三次复现一致。

分析：号码被正确拒绝，但反馈容器选择错误。区域内计数与提交区实际文本同时证明这一差异，不只依据视觉距离。

## 证据与运行命令

联系人字段区域没有提示：

![无效手机号保留在 Contact information 中，区域内无提示](assets/contact-feedback-contact-region.png)

实际提示位于提交区域：

![手机号提示位于 Agree to booking terms 上方](assets/contact-feedback-submit-region.png)

[完整页面](assets/contact-feedback-actual.png) 可核对两个区域位置。区域计数见 [results.json](assets/results.json) 的 `contact-feedback`。

依赖见 [README](README.md#自动化复现)。在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case contact-feedback --repeat 3
```
