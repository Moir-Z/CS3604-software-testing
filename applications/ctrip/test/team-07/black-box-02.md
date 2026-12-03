# 重庆机场链接打开北京首都机场

## 测试方法与设计依据

黑盒测试。从国内机场目录中选择需求列出的重庆链接，检查链接的城市与目标页标题、概览中的城市是否一致。

## 需求依据

REQ-9.2 将 Chongqing 列为国内机场目录 C 分组的城市链接。REQ-9.3 定义了根据所选机场查看概览的行为，并给出了北京首都机场的标题和城市信息。此用例检查目标机场的城市身份。[REQ-9.2](../../requirements/requirements.yaml#L4024) · [REQ-9.3](../../requirements/requirements.yaml#L4076)

## 与已有测试的区别

REQ-9.2 的基线检查 Chongqing 链接是否可见。REQ-9.3 的基线从热门机场直接打开北京首都机场。本用例从国内机场目录点击重庆并检查目标页的身份。[REQ-9.2 基线](../baseline/REQ-9.2.spec.ts) · [REQ-9.3 基线](../baseline/REQ-9.3.spec.ts)

## 前置条件与复现步骤

按[启动说明](README.md#测试环境)打开 Ctrip，在未登录的首页操作。

1. 在顶部导航直接点击 **More services**，再点击 **Airport guide**。
2. 在 **Domestic airports** 找到 **C** 分组。页面默认选中 C，也可点击 **C**。
3. 点击 **Chongqing**。
4. 查看目标页标题和 **Airport overview** 中的城市。

## 预期行为

Chongqing 链接应打开重庆对应的机场信息。页面标题和概览中的城市应与所选城市一致。

## 实际行为

目标页标题为 `Beijing Capital Airport`，**Airport overview** 显示所在地为 `Beijing`。

## 证据

![国内机场目录 C 分组中的 Chongqing 链接](assets/02-airport-link.png)

![点击 Chongqing 后显示北京首都机场概览](assets/02-airport-destination.png)
