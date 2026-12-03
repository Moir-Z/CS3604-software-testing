# WB-07-01：旧短信验证码可用于新的登录尝试

## 测试方法与设计依据

白盒状态路径测试。[backend/app.py](../../backend/app.py) 的 `auth.login_sms` 按 `sid + phone + purpose` 查找验证码，只检查记录存在、值相等及账号存在；成功后未消费记录。`auth.logout` 仅删除会话，遗留验证码仍可命中。

覆盖“从未发送时拒绝 → 发送后成功登录 → 退出刷新 → 新尝试未发送”的路径。

## 需求依据

[REQ-1.13](../../requirements/requirements.yaml) 要求没有在当前尝试发送验证码时拒绝认证；REQ-1.4 规定验证码仅在当前尝试发送后有效；REQ-1.8 规定退出和刷新后保持未登录。

## 与已有测试的区别

[REQ-1.13 baseline](../baseline/REQ-1.13.spec.ts) 只测试全新上下文从未发送；[REQ-1.4 baseline](../baseline/REQ-1.4.spec.ts) 检查单次短信登录；[REQ-1.8 baseline](../baseline/REQ-1.8.spec.ts) 检查退出。本用例串联两次登录尝试，覆盖遗留记录。

## 前置条件与复现步骤

启动 Ctrip，使用新浏览器会话；教学短信账号 `13800000041`，模拟验证码 `123456`。

1. 首页 Log in → Verification code login，填写上述号码和验证码，勾选 Agree to terms。
2. 不发送验证码，点击 Log in，确认正常显示 Send a verification code first，作为对照。
3. 点击 Send code，等待 Resend code，再点击 Log in，确认 My account 出现。
4. 悬停 My account → Log out，刷新并确认 Log in 入口可见。
5. 再打开短信登录表单，填写相同号码和验证码、勾选条款；本次不要点击 Send code。
6. 点击 Log in，观察导航和表单。

## 预期行为与实际行为

预期：新尝试未发送验证码，应拒绝认证、保留短信表单，不出现 My account。

实际：返回首页并出现 My account。三次复现中，每次仅有一次 auth.send_code，后一次未发送的 auth.login_sms 仍返回 200。

分析：已退出会话不等于验证码记录消失；查询没有当前尝试标识，导致旧记录被重复使用。不要求真实短信或额外过期策略。

## 证据与运行命令

提交前，按钮仍为 Send code：

![新登录尝试尚未发送验证码](assets/sms-replay-before.png)

提交后，首页出现 My account：

![旧验证码仍触发成功认证](assets/sms-replay-actual.png)

网络观测与对照结果见 [results.json](assets/results.json) 的 `sms-replay`。

依赖见 [README](README.md#自动化复现)。在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case sms-replay --repeat 3
```
