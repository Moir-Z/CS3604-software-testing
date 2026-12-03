# Ctrip · Team 07 · 三分支测试整合

## 团队名单

张宇涵、史浩廷、雷博琛。组长网站用户名：Moir_HH。Fork：Moir-Z/CS3604-software-testing。

整合分支：`team-07/ctrip-tests-integrated`，从 `main` 新建。先推送当前本地材料，再合并两个指定分支；应用源码、需求和 baseline 均保持原版本。

## 八类独立问题

| 编号与完整文档 | 方法 | 需求 | 关键实际结果 | 新环境复验 |
| --- | --- | --- | --- | --- |
| [WB-07-01：旧短信码跨尝试复用](white-box-01.md) | 白盒状态路径 | REQ-1.4、1.13、1.8 | 退出后新尝试未发送也认证成功 | 3/3 |
| [WB-07-02：订单倒计时回涨](white-box-02.md) | 白盒重绘路径 | REQ-4.2、4.4 | 等待后切换筛选，同一订单计时增加 | 3/3 |
| [WB-07-03：旧票价卡混入新日期](01-booking-date.md) | 白盒状态组合 | REQ-2.7、2.12 | 7 月 21 日 JD5162 卡片打开 7 月 22 日预订页 | 3/3 |
| [BB-07-01：修改去程后保留逆序返程](black-box-01.md) | 黑盒边界、状态转换 | REQ-2.3 | 26 日出发、25 日返回，显示 -1 days | 3/3 |
| [BB-07-03：月历接受过去日期](03-monthly-fares.md) | 黑盒入口一致性 | REQ-2.3、2.8 | 首页禁用的 7 月 18 日可从月历提交 | 3/3 |
| [WB-07-05：新支付订单不在待报销中](white-box-04-voucher-eligibility.md) | 白盒生命周期 | REQ-8.3、3.9 | 新单已支付却缺失，相同资格种子单可见 | 3/3 |
| [WB-07-04：联系人反馈区域错误](white-box-03-contact-validation.md) | 白盒校验分支 | REQ-3.5、3.8 | 手机号提示出现在提交区，指定校验区为空 | 3/3 |
| [BB-07-02：机场城市链接跳错](black-box-02.md) | 黑盒导航、白盒映射 | REQ-9.2、9.3 | 重庆与长春都跳到北京，成都正常 | 3/3 |

每篇正式用例均包含设计依据、需求、baseline 差异、前置条件、复现步骤、预期与实际、内嵌截图及分析、准确执行命令。8 类是去重后的问题数，不将同一问题的多次执行、两个错误城市或不同来源截图重复计分。

**预期依据**：以仓库 [requirements.yaml](../../requirements/requirements.yaml) 及其声明的教学数据为准，未对独立在线参考系统实测。机场用例的目标城市来自链接语义推导，需求没有规定重庆、长春机场详情；其解释边界在用例和 [综合分析](ANALYSIS.md) 中明确保留，不将推导伪装为已验证参考行为。

## 合并来源与去重

| 来源 | 提交 | 原始条数 | 处理 |
| --- | --- | --- | --- |
| 当前本地材料 | `412fc12` | 3 | 保留短信、倒计时、返程测试及最初证据 |
| `codex/ctrip-requirement-tests` | `4d0e49e` | 4 | 加入旧票价卡、月历、机场分析；返程合并 |
| `team-07/ctrip-tests` | `e247450` | 4 | 加入联系人、新支付订单；返程与机场合并 |

11 条原始文档去重为 8 类问题；[02-round-trip.md](02-round-trip.md)、[04-airport-links.md](04-airport-links.md) 保留为合并索引。同名但不同内容的两个白盒测试另存为联系人与凭证文档。原始分支的所有截图和浏览器记录保留，详见 [integration-manifest.json](assets/integration-manifest.json)。

## 验证结果

- 应用源码基准：`cfacdb1322043bbd3b34b90ac74ad65fef9595c7`。
- 整合后八类各执行 3 次：**24 次触发断言、0 次准备错误**，见 [integrated-results.json](assets/integrated-results.json)。退出码 1 表示测试揭露了错误，并非需求测试通过。
- 扩大后的原始 baseline 子集：**28/31 通过，3 条失败**，见 [integrated-baseline-summary.json](assets/integrated-baseline-summary.json)。失败为两条凭证 Record 寻址与一条机场巴士 Record 寻址；未修改或隐藏失败，原因详见 [综合分析](ANALYSIS.md#原始-baseline-的三处失败)。
- 初次本地验证的 9 次复现与 15 条通过的 baseline 是此前较小子集的历史记录，分别保留在 [results.json](assets/results.json) 和 [baseline-summary.json](assets/baseline-summary.json)，不与本轮结果混用。
- 全部业务状态通过 UI 建立；API 只作观测。没有注入 cookie、浏览器存储、数据库或业务响应，没有修改系统时钟。凭证用例会在本地教学应用中创建并模拟支付新订单，种子订单不修改。

## 测试环境

本次：Windows、Python 3.14.6、Node.js 24.14.1、Playwright 1.65.2、Chromium 159.0.8154.6；时区 Asia/Shanghai。应用业务时钟固定 2026-07-19 08:00；倒计时等待真实时间，不假定固定有效期。两个来源分支自己的 Edge 截图与原始环境描述作为历史证据保留，不能冒充本次 Chromium 采集。

## 启动应用

在仓库根目录打开第一个 PowerShell 终端：

```powershell
Set-Location .\applications\ctrip
.\start.bat --port auto --host 127.0.0.1
```

打开启动器实际打印的 URL，本次为 `http://127.0.0.1:3000`。保持进程运行。启动器保留现有数据库；倒计时用例要求种子订单 `CTRIP20260721001` 仍待付款且剩余时间大于 15 秒。脚本不重置数据库。

## 运行自动化

当前机器已安装本地依赖。若在新环境首次运行，在仓库根目录打开第二个 PowerShell 终端：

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

已经安装过时，每次新终端只需设置变量并运行：

```powershell
$runtime = Join-Path (Get-Location).Path '.local-runtime\team-07'
$env:NODE_PATH = Join-Path $runtime 'node_modules'
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $runtime 'browsers'
$env:TEMP = Join-Path $runtime 'tmp'
$env:TMP = $env:TEMP
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --repeat 3
```

替换为实际 URL。默认把本轮报告写入 `assets/integrated-results.json`，首轮截图写入同目录；原始 `results.json` 不覆盖。可加 `--headed` 显示浏览器，或用 `--case` 单独运行以下任一标识：

```text
sms-replay
countdown-reset
stale-booking-date
return-date
monthly-past-date
paid-voucher
contact-feedback
airport-misrouting
```

为保留提交截图，重跑可加 `--out .\.local-runtime\team-07\recheck`。退出码：0 为需求断言全通过，1 为观察到违背断言的行为，2 为环境或准备阶段错误。不要修改断言去接受目标系统的错误行为。

### 原始 baseline 对照

沿用上述环境变量：

```powershell
$env:BASE_URL = 'http://127.0.0.1:3000'
node .\.local-runtime\team-07\node_modules\@playwright\test\cli.js test --config .\applications\ctrip\test\team-07\scripts\baseline.config.cjs
```

配置选取相关的 31 条原始测试，输出到 `.local-runtime/team-07/`。本版存在前述 3 条原始失败，预期该对照命令返回非零。范围不是全仓库测试。

## 截图分析示例

联系人用例中的字段区域与实际提示落点分开展示，详细步骤、区域计数和完整页面在对应文档中：

![联系人区域没有提示](assets/contact-feedback-contact-region.png)

![联系人提示实际出现在提交区域](assets/contact-feedback-submit-region.png)

## 提交信息

- 分支：`team-07/ctrip-tests-integrated`
- PR 标题：`[Ctrip][Team 07] Add fault-revealing tests`
- PR 正文：[PR_BODY.md](PR_BODY.md)
- 上游目标：`code-philia/CS3604-software-testing` 的 `main`
- 截止：2026 年 12 月 3 日 24:00，北京时间。

提交内容限于本组目录，包含测试、分析与证据；不包含依赖、构建输出、运行数据库或应用修复。
