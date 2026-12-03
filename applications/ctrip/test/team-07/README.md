# Ctrip · Team 07 · Fault-revealing tests

## 团队信息

- 团队编号：07
- 组长网站用户名：Moir_HH
- Fork：Moir-Z/CS3604-software-testing
- 组员：
- 提交分支：`team-07/ctrip-fault-tests`

## 提交用例

| 用例 | 方法 | 需求 | 实际失败 | 独立复现 |
| --- | --- | --- | --- | --- |
| [white-box-01](white-box-01.md) | 白盒：验证状态跨尝试复用路径 | REQ-1.4、REQ-1.13、REQ-1.8 | 退出并重新打开登录后，没有重新发送验证码，仍能使用旧验证码登录 | 3/3 |
| [white-box-02](white-box-02.md) | 白盒：列表重绘与计时路径 | REQ-4.2、REQ-4.4 | 切换订单标签后，同一订单剩余支付时间增加 | 3/3 |
| [black-box-01](black-box-01.md) | 黑盒：日期边界与状态转换 | REQ-2.3 | 修改出发日后保留更早的返程日，显示 `-1 days` 且无校验提示 | 3/3 |

每条用例分别描述设计依据、需求、与 baseline 的差异、前置条件、手工复现步骤、预期、实际及证据。三条用例针对不同状态和不同根因；同一缺陷的三次重复不计为三条测试。

预期行为以 [requirements.yaml](../../requirements/requirements.yaml) 的文字契约为判定依据。参考目录的静态截图用于页面语境，不能单独证明动态状态转换；未对外部在线携程系统进行对照实测。

## 已执行验证

- 被测提交：`cfacdb1322043bbd3b34b90ac74ad65fef9595c7`。
- 环境：Windows、Python 3.14.6、Node.js 24.14.1、Playwright 1.65.2、Chromium 159.0.8154.6，浏览器时区 Asia/Shanghai。
- 三条新增用例各在独立浏览器上下文中执行 3 次，共 9 次需求断言失败；准备阶段错误 0 次。详见 [results.json](assets/results.json)。
- 原始 baseline 中 REQ-1.4、REQ-1.8、REQ-1.13、REQ-2.3、REQ-4.2 五份文件的 15 条测试全部通过。详见 [baseline-summary.json](assets/baseline-summary.json)。这只是相关基线子集，并非全仓库测试结论。
- 自动化仅通过公开 UI 建立登录、搜索和日期状态；没有注入 cookie、localStorage、sessionStorage 或数据库，没有拦截或改写业务响应，没有修改系统时钟。
- 应用使用需求规定的固定业务日期 2026-07-19；计时用例等待真实流逝的 5 秒，不假定订单的固定有效时长。
- 应用源码和 baseline 未修改。依赖、运行日志、数据库保留在 Git 忽略目录中。

## 启动应用

在仓库根目录打开第一个 PowerShell 终端：

```powershell
Set-Location .\applications\ctrip
.\start.bat --port auto --host 127.0.0.1
```

保持该终端运行。以终端实际打印的 URL 为准，本次验证为 `http://127.0.0.1:3000`。启动器不会清空已有数据库；计时用例要求需求自带订单 `CTRIP20260721001` 仍为 Pending payment，且剩余时间超过 15 秒。脚本不会重置数据库或取消这个种子订单。

## 首次安装自动化依赖

在仓库根目录打开第二个 PowerShell 终端；以下运行文件均保存在仓库内：

```powershell
$runtime = Join-Path (Get-Location).Path '.local-runtime\team-07'
New-Item -ItemType Directory -Path (Join-Path $runtime 'tmp') -Force | Out-Null
$env:TEMP = Join-Path $runtime 'tmp'
$env:TMP = $env:TEMP
npm.cmd install --prefix $runtime --cache (Join-Path $runtime 'npm-cache') --no-audit --no-fund @playwright/test@1.65.2
$env:NODE_PATH = Join-Path $runtime 'node_modules'
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $runtime 'browsers'
node (Join-Path $runtime 'node_modules\playwright\cli.js') install chromium
```

当前机器已经完成上述安装，无需再次下载。

## 运行复现脚本

每次新开终端后，先在仓库根目录设置本地依赖路径：

```powershell
$runtime = Join-Path (Get-Location).Path '.local-runtime\team-07'
$env:NODE_PATH = Join-Path $runtime 'node_modules'
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $runtime 'browsers'
$env:TEMP = Join-Path $runtime 'tmp'
$env:TMP = $env:TEMP
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --repeat 3
```

将 `--base-url` 换成启动器实际打印的 URL。可加 `--headed` 显示浏览器，也可用 `--case sms-replay`、`--case countdown-reset` 或 `--case return-date` 单独运行。

脚本保留正常的需求断言：**当前有缺陷的实现应返回退出码 1**，并打印 `REQUIREMENT-VIOLATION`；这表示成功揭露了需求违背，不是测试通过。退出码 2 表示环境或准备阶段错误；只有全部需求断言通过才返回 0。不要将断言改为接受错误行为来获得绿色结果。

默认覆盖本组 `assets/results.json` 和首轮截图。若只想验证而保留提交证据，可额外指定：

```powershell
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --repeat 3 --out .\.local-runtime\team-07\recheck
```

### 重跑相关 baseline 对照

使用上面的同一终端和环境变量：

```powershell
$env:BASE_URL = 'http://127.0.0.1:3000'
node .\.local-runtime\team-07\node_modules\@playwright\test\cli.js test --config .\applications\ctrip\test\team-07\scripts\baseline.config.cjs
```

该配置只选择上文列出的 15 条原始测试，报告输出到 `.local-runtime/team-07/`，不会改写 baseline 文件。调整 BASE_URL 以匹配服务器实际地址。

## 提交 PR

先补齐本页组员信息并检查截图、用例文档，然后在仓库根目录执行：

```powershell
git status --short
git add applications/ctrip/test/team-07
git commit -m "test(ctrip): add Team 07 fault-revealing cases"
git push -u origin team-07/ctrip-fault-tests
```

向 `code-philia/CS3604-software-testing` 的 `main` 分支发起 PR。

- 标题：`[Ctrip][Team 07] Add fault-revealing tests`
- 正文：[PR_BODY.md](PR_BODY.md)
- 截止：2026 年 12 月 3 日 24:00，北京时间。

