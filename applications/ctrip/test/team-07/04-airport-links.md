# 合并索引：重庆与长春机场错误跳转

本文件与另一分支的重庆导航测试已统一为 [BB-07-02](black-box-02.md)。城市身份、代码映射、需求解释边界、原始图片及新复验记录均在正式文档中，不重复计数。

来源：`codex/ctrip-requirement-tests`，提交 `4d0e49e`。原始逐次跳转见 [browser-observations.json](assets/browser-observations.json)。

## 原始截图与分析

![从重庆城市链接进入北京首都机场](assets/airport-wrong-city.png)

该图的标题与 Location 均指向北京；原始记录还保留长春同样跳转到 `#/airports/beijing`、成都正确跳转的对照。需要区分已观察的跳转事实与从链接标注推导的预期城市，正式文档已明确这一点。
