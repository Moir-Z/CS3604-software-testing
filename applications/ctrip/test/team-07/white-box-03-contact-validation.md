# WB-07-04：无效联系手机号反馈落入提交区域

## 测试方法与设计依据

白盒分支测试。来源为 `team-07/ctrip-tests` 的 `white-box-01.md`；因与本地短信验证码文档同名，合并时另存为本文件，两个不同问题均保留。

[pages-flights.js](../../frontend/pages-flights.js) 为 Contact information 创建 `#contact-error-host`，但 `submitBooking` 的 `!isValidPhone(booking.contact)` 分支调用 `topAlert(#submit-alert-host, ...)`。先提供有效乘客和条款状态，再用 10 位号码隔离联系人失败路径。

## 需求依据

[requirements.yaml](../../requirements/requirements.yaml) 的 **REQ-3.5** 明确 Contact information 是命名的 booking contact-validation region，联系人反馈与 Passenger details 分开；**REQ-3.8** 提供正常乘客资料和提交路径。

本用例检验指定校验区域，不声称系统错误地接受了手机号，也不增加未规定的国际区号规则。

## 与已有测试的区别

[REQ-3.5 baseline](../baseline/REQ-3.5.spec.ts) 只把预填手机号换成有效的 13800000014，并检查没有提示。新增进入失败分支后定位提示归属；正常值仍无提示是对照。

## 前置条件与复现步骤

启动应用并使用新浏览器上下文。教学账号 `ctrip_user@example.com` / `Travel1234`。

1. 首页 Log in，填写账号、密码，勾选 Agree to terms 后登录。
2. 搜索默认 Chengdu → Guangzhou、2026-07-21；JD5162 → Show fares → Economy fare → Book。
3. Passenger details：Full name 填 Wang Wu，ID number 填课程测试值 `110101199001011237`。
4. 确认 Contact mobile 预填 `13800000010`；可先替换为有效 `13800000014` 并移出焦点，确认没有提示。
5. 再改为十位 `1380000001`，勾选 Agree to booking terms，点 Submit order。
6. 比较 Contact information 内部与提交条款上方的提示。

## 预期行为与实际行为

预期：保留 Book flight，在命名的 Contact information 校验区反馈号码无效，乘客区域不受影响。

实际：全局出现 `Enter a valid contact mobile number`，但 Contact information 和 Passenger details 内的 alert 都为空；该提示被写入条款上方的提交区。整合环境独立复现 3/3。

## 截图与分析

**图 1：联系人区域。** 无效号码仍在字段中，区域内没有校验提示。

![无效联系人号码及空的区域内反馈](assets/contact-feedback-contact-region.png)

**图 2：实际提示落点。** 同一操作后的 alert 位于 Agree to booking terms 上方，与联系人字段相距多个服务区块。

![联系人错误提示被放入提交区域](assets/contact-feedback-submit-region.png)

[完整页面截图](assets/contact-feedback-actual.png) 可核对两个区域在同一页面的位置。[原分支截图](assets/03-contact-alert.png) 也保留。JSON 中 `contactAlerts=[]`、`passengerAlerts=[]` 与非空 `submitAreaFeedback` 提供了语义区域上的直接观测，不仅依赖视觉距离。

## 自动化与证据

依赖和环境变量见 [README](README.md#运行自动化)。仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case contact-feedback --repeat 3
```

结果见 [integrated-results.json](assets/integrated-results.json) 的 `contact-feedback`；当前实现返回 1。
