# 合并索引：更改去程后的负数行程

该用例与另外两个分支的返程日期测试属于同一个问题，完整需求、步骤、三轮复验及截图分析已统一到 [BB-07-01](black-box-01.md)，不再重复计数。

来源：`codex/ctrip-requirement-tests`，提交 `4d0e49e`。原始观测见 [browser-observations.json](assets/browser-observations.json)。

## 原始截图与分析

![修改去程后保留较早返程，显示 -1 days](assets/round-trip-minus-one.png)

该画面证明逆序日期留在表单中；[点击 Search flights 后的结果截图](assets/round-trip-result.png) 进一步证明原路径没有在提交时阻止该组合。它与本地截图、另一分支的 [返程截图](assets/01-return-date.png) 相互印证，属于同一根因。
