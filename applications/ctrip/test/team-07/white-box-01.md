# WB-07-01：旧短信验证码跨登录尝试复用

## 测试方法与设计依据

白盒测试，针对验证码记录存在分支以及退出后再次认证的状态转换路径。

- [backend/app.py](../../backend/app.py) 第 363–381 行：`auth.login_sms` 按 `sid + phone + purpose=login` 查找记录；只判断记录存在、验证码相等以及账号存在，没有检验该记录是否属于当前登录尝试，也没有在成功后消费记录。
- 同文件第 401–403 行：`auth.logout` 只删除 `sessions` 中的记录，留下 `verify_codes`。
- [frontend/pages-core.js](../../frontend/pages-core.js) 的 `renderSmsLogin` 第 382–422 行：重新打开短信登录表单时展示 Send code，提交时仍直接调用 `auth.login_sms`。

覆盖路径：首次未发送时拒绝 → 发送并成功登录 → 退出、刷新 → 新尝试不发送而复用旧记录。用首次未发送时的拒绝作为对照，区分“从未发送”与“仅在旧尝试中发送”。

## 需求依据

[requirements.yaml](../../requirements/requirements.yaml)：

- **REQ-1.13** 明确要求，没有在 **current attempt** 中发送验证码时必须拒绝认证，保留短信表单且不得显示 My account。
- **REQ-1.4** 说明模拟验证码仅在当前尝试发送后有效。
- **REQ-1.8** 规定退出后应保持未登录状态，包括刷新后。

本用例不要求真实短信、验证码随机化或额外有效期策略；只检验已有的“当前尝试”约束。

## 与已有测试的区别

- [REQ-1.13.spec.ts](../baseline/REQ-1.13.spec.ts) 只在全新上下文中测试从未发送验证码的情况。
- [REQ-1.4.spec.ts](../baseline/REQ-1.4.spec.ts) 测试单次发送与登录。
- [REQ-1.8.spec.ts](../baseline/REQ-1.8.spec.ts) 测试密码登录后的退出与刷新。

本用例将成功短信登录、退出、刷新和第二次未发送认证串联，覆盖遗留验证码记录的分支。

## 前置条件与测试数据

1. 按 [团队 README](README.md) 启动 Ctrip；使用全新的浏览器无痕上下文。
2. 使用需求自带的已有短信账号 `13800000041`；模拟验证码 `123456`。
3. 全部登录操作勾选 Agree to terms。不预先写入验证码、会话或存储。

## 手工复现步骤

1. 首页 → Log in → Verification code login。
2. 填 Mobile number `13800000041`，Verification code `123456`，勾选 Agree to terms；不发送验证码，点击 Log in。
3. 确认出现 `Send a verification code first` 且没有 My account，这是对照步骤。
4. 点击 Send code，等待按钮变为 Resend code，再点击 Log in，确认出现 My account。
5. 悬停 My account → Log out；刷新页面，确认出现 Log in 导航入口。
6. 再次通过 Log in → Verification code login 打开新表单。
7. 再填相同手机和验证码、勾选条款；确认按钮仍为 **Send code**，本轮不要点击它。
8. 点击 Log in，观察导航和表单。

## 预期与实际

| 项目 | 预期 | 实际 |
| --- | --- | --- |
| 新尝试未发送验证码 | 拒绝认证，保留 Mobile number 表单，不出现 My account | 返回首页、显示 My account，Mobile number 表单消失 |
| 初次完全未发送的对照 | 拒绝 | 正常拒绝 |

三次独立上下文均复现；网络日志中每轮只有一次 `auth.send_code`，最后一次 `auth.login_sms` 却返回 200，并返回手机号 `13800000041` 的用户。

## 证据与自动化

- [新尝试提交前截图](assets/white-box-01-before.png)：已填验证码，按钮为 Send code。
- [错误认证后的截图](assets/white-box-01-actual.png)：首页出现 My account。
- [三次结果与 API 观测](assets/results.json)：筛选 `case = sms-replay`。
- [复现脚本](scripts/reproduce.cjs)：依赖与环境变量见 [README](README.md)。在仓库根目录执行：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --case sms-replay --repeat 3
```

当前实现预期退出码为 1。所有业务动作均通过公开 UI 执行；网络记录只作观测。

## 整合后的截图与分析

整合环境再次独立复验 3/3。新结果见 [integrated-results.json](assets/integrated-results.json) 的 `sms-replay`，初次本地提交的 `results.json` 与原图继续保留。

**提交前：新尝试尚未发送。** 表单已有手机与验证码，但按钮仍为 Send code；对照步骤已验证“首次完全未发送”会被正常拒绝。

![新尝试没有发送验证码](assets/sms-replay-before.png)

**提交后：旧记录导致认证。** 页面出现 My account。网络观测显示本轮没有新的 `auth.send_code`，因此不是截图遗漏了重发操作。

![复用旧尝试验证码仍成功登录](assets/sms-replay-actual.png)

该组合覆盖的是“遗留记录仍存在”这一分支，与只在全新上下文输入固定验证码的 baseline 不同。
