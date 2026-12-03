# Ctrip 软件测试 · Team 07

## 组员

张宇涵、史浩廷、雷博琛。课程网站组长用户名：Moir_HH。

## 测试用例

| 文档 | 测试方法 | 需求 | 检查内容 |
| --- | --- | --- | --- |
| [black-box-01.md](black-box-01.md) | 黑盒边界值、状态转换 | REQ-2.3 | 修改出发日后保留更早返程，显示负天数 |
| [black-box-02.md](black-box-02.md) | 黑盒导航身份 | REQ-9.2、REQ-9.3 | 重庆、长春城市链接打开北京机场 |
| [black-box-03.md](black-box-03.md) | 黑盒边界值、入口一致性 | REQ-2.3、REQ-2.8 | 月历允许选择首页已禁用的过去日期 |
| [white-box-01.md](white-box-01.md) | 白盒认证状态路径 | REQ-1.4、REQ-1.13、REQ-1.8 | 旧验证码用于新的未发送登录尝试 |
| [white-box-02.md](white-box-02.md) | 白盒重绘路径 | REQ-4.2、REQ-4.4 | 切换筛选后同一订单倒计时增加 |
| [white-box-03.md](white-box-03.md) | 白盒状态组合 | REQ-2.7、REQ-2.12 | 旧票价卡使用未提交的新日期 |
| [white-box-04.md](white-box-04.md) | 白盒校验分支 | REQ-3.5、REQ-3.8 | 联系人反馈没有出现在指定校验区域 |
| [white-box-05.md](white-box-05.md) | 白盒订单生命周期 | REQ-8.3、REQ-3.9 | 新支付订单被待报销资格判断跳过 |

每份用例包含设计依据、需求编号、与已有测试的区别、前置条件、复现步骤、预期与实际、截图分析和运行命令。预期以仓库 [requirements.yaml](../../requirements/requirements.yaml) 为依据；机场城市身份的语义推导范围在对应文档中说明。未实测独立在线参考系统。

## 目录结构

```text
team-07/
├── README.md
├── black-box-01.md
├── black-box-02.md
├── black-box-03.md
├── white-box-01.md
├── white-box-02.md
├── white-box-03.md
├── white-box-04.md
├── white-box-05.md
├── assets/
│   ├── results.json
│   ├── baseline-summary.json
│   └── *.png
└── scripts/
    ├── reproduce.cjs
    └── baseline.config.cjs
```

## 环境与启动

验证环境：Windows、Python 3.14.6、Node.js 24.14.1、Playwright 1.65.2、Chromium 159.0.8154.6，时区 Asia/Shanghai。应用业务日期固定为 2026-07-19，倒计时使用真实流逝时间。

在仓库根目录打开第一个 PowerShell 终端：

```powershell
Set-Location .\applications\ctrip
.\start.bat --port auto --host 127.0.0.1
```

保持进程运行，使用终端实际打印的 URL。下面以 `http://127.0.0.1:3000` 为例。启动器保留现有数据库；倒计时用例要求种子订单 CTRIP20260721001 仍为待付款且剩余时间大于 15 秒。脚本不重置数据库。

## 自动化复现

在仓库根目录的第二个 PowerShell 终端配置依赖。首次运行执行全部命令；依赖已安装时，跳过 npm install 和浏览器安装两行即可。

```powershell
$runtime = Join-Path (Get-Location).Path '.local-runtime\team-07'
New-Item -ItemType Directory -Path (Join-Path $runtime 'tmp') -Force | Out-Null
$env:TEMP = Join-Path $runtime 'tmp'
$env:TMP = $env:TEMP
npm.cmd install --prefix $runtime --cache (Join-Path $runtime 'npm-cache') --no-audit --no-fund @playwright/test@1.65.2
$env:NODE_PATH = Join-Path $runtime 'node_modules'
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $runtime 'browsers'
node (Join-Path $runtime 'node_modules\playwright\cli.js') install chromium
node .\applications\ctrip\test\team-07\scripts\reproduce.cjs --base-url http://127.0.0.1:3000 --repeat 3
```

每个用例可按其文档中的 `--case` 命令单独执行。可加 `--headed` 显示浏览器；加 `--out .\.local-runtime\team-07\recheck` 可保留提交中的截图和报告。

退出码 0 表示需求断言全部通过；1 表示观察到违背断言的行为；2 表示环境或准备阶段错误。当前实现会触发用例断言，正常复现时返回 1。

全部前置状态通过公开 UI 建立，API 仅作观测。凭证用例会创建并模拟支付新的教学订单，不修改种子单或直接编辑数据库。

## 验证记录

- 八条用例各执行三次，共 24 次触发断言，准备阶段错误 0 次：[results.json](assets/results.json)。
- 相关 baseline 子集：28/31 通过。两条凭证用例和一条机场巴士用例因页面缺少其定位所需的 Record 语义身份而失败：[baseline-summary.json](assets/baseline-summary.json)。这些失败未作为新增测试计数。

使用相同环境变量，在仓库根目录运行 baseline 对照：

```powershell
$env:BASE_URL = 'http://127.0.0.1:3000'
node .\.local-runtime\team-07\node_modules\@playwright\test\cli.js test --config .\applications\ctrip\test\team-07\scripts\baseline.config.cjs
```

该配置只选择相关的 31 条测试，报告写入 `.local-runtime/team-07/`；不是全仓库测试。上述三条失败会使命令返回非零。

## PR 信息

标题：`[Ctrip][Team 07] Add fault-revealing tests`。

提交目标：`code-philia/CS3604-software-testing` 的 `main`。提交范围仅为本组测试目录，不包含应用修复、依赖、构建产物或运行数据库。
