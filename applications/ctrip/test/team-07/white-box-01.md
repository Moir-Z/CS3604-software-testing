# 无效联系手机号的提示出现在订票条款上方

## 测试方法与设计依据

白盒测试。`frontend/pages-flights.js` 的 `submitBooking` 先检查乘客资料，再判断 `!isValidPhone(booking.contact)`。页面为 **Contact information** 设置了 `#contact-error-host`。该无效号码分支把提示写入条款上方的 `#submit-alert-host`。用有效乘客资料和十位手机号进入该分支，检查提示所在区域。[联系人区域](../../frontend/pages-flights.js#L365) · [无效手机号分支](../../frontend/pages-flights.js#L527)

## 需求依据

REQ-3.5 指定 **Contact information** 为订票联系人校验区域，并要求联系人反馈与 **Passenger details** 分开。REQ-3.8 提供了用于隔离联系人校验的有效乘客资料和正常提交流程。[REQ-3.5](../../requirements/requirements.yaml#L1581) · [REQ-3.8](../../requirements/requirements.yaml#L1757)

## 与已有测试的区别

REQ-3.5 的基线把预填手机号改为有效值 `13800000014`，确认联系人区域没有提示。本用例填写十位手机号并提交，检查无效号码分支是否在指定区域显示提示。[REQ-3.5 基线](../baseline/REQ-3.5.spec.ts)

## 前置条件与复现步骤

按[启动说明](README.md#测试环境)打开 Ctrip。使用教学账号 `ctrip_user@example.com`，密码 `Travel1234`。

1. 点击 **Log in**，输入账号和密码，勾选 **Agree to terms** 并登录。
2. 在首页搜索 **Chengdu → Guangzhou**，去程为 **2026-07-21**。在 **Flight JD5162** 中点击 **Show fares**，再在 **Economy fare** 中点击 **Book**。
3. 在 **Passenger details** 填写 **Full name** 为 `Wang Wu`，**ID number** 为课程提供的测试号码 `110101199001011237`。
4. 在 **Contact information** 确认 **Contact mobile** 预填 `13800000010`，再改为十位的 `1380000001`。
5. 勾选 **Agree to booking terms**，点击 **Submit order**，观察联系人区域和条款上方。

## 预期行为

页面留在 **Book flight**，并在需求指定的 **Contact information** 区域内显示手机号校验提示。

## 实际行为

页面留在 **Book flight**。提示 `Enter a valid contact mobile number` 出现在 **Agree to booking terms** 上方，**Contact information** 区域内没有提示。

## 证据

![联系人手机号无效，提示出现在条款上方](assets/03-contact-alert.png)
