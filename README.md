# 星沐野三周目 · 协作仓库

当前任务见 [R37 精简 LRCA 可行性评估](docs/37-lrca.md)。此前任务见 [R35 游戏内聊天与主动社交](docs/35-chat.md) 和 [R33–R34 审核意见](reviews/R33-R34-Astra.md)。交接沿用 [R33](docs/33-handoff.md)，社交规则以 R35 为准。[R24 首轮部署](docs/24-ningbo.md) 和仓库插件目录保留作历史基线。

|入口|用途|
|---|---|
|[需求](docs/01-requirements.md)|已决定事项和待定项|
|[架构与原型](docs/02-design.md)|比较两个 Boss 的依赖|
|[旧插件分析](docs/03-legacy.md)|可复核线索|
|[改动记录](docs/04-changes.md)|变更、证据、回退与待办|
|[协作流程](docs/05-workflow.md)|评审与合并|
|[原件校验表](inventory/sources.csv) / [旧目录表](inventory/legacy.csv)|原件另存，不纳入 Git|
|[独立评审 001](reviews/001.md)|可单独复制给网页端|
|[复测 001](tests/001.md)|给宁波 DSH 的任务草案，尚未派发|

原件在同级 private，缺少原件仍可评审。添加新文件类型时调整 .gitignore 并核对暂存清单。

## 架构评审 002

[Claude 积木清单](reviews/002.md) · [经济证据](docs/06-economy.md) · [旧回收价格](inventory/recycle.csv)。先评审系统组合与平衡，组件原型 001 暂缓。

## 当前方向

[二周目等级复核与三周目角色成长](docs/07-level-review.md) · 以 R08 为准，早期评审保留作参考。

[四角色设计与菜单核查](docs/08-four-roles.md) · [每日随机委托逐项初筛](inventory/daily-review.csv) · 以 R09 为准。

## 最新范围 R10

[模组接入、进服优化与委托](docs/09-modules.md) · [四角逐级经验](inventory/role-xp.csv)。R10 替代 R09 的被动开关和空中限制。

## R11 武器与模组审查

[角色与武器](docs/10-anime.md) · [武器 ID 和伤害参数](inventory/anime-weapons.csv) · [基岩重构代码审查](docs/11-br-code.md)

## R12 讨论稿

[单角色、坐骑祈愿、材料来源和插件辨识](docs/12-mount-wish.md)。四角方案留作历史对照。

## R13 范围更新

[一键建造、拍卖停用、十级副本和材料星级](docs/13-scope.md)。取舍以本页为准，星级和获取方式待平衡。

## R14 祈愿概率

[二周目存档与三周目祈愿平衡提案](docs/14-wish.md) · [离线复算脚本](src/analysis/wish-replay.js)。确认一钻一抽，概率仍为提案。

## R15 田园池与共享保底

[全模组奖励与分池提案](docs/15-pools.md) · [95项种植奖励权重表](inventory/farm-wish.csv)

## R16 农机与家园祈愿

[配方、负载及奖励分级](docs/16-machines-home.md) · [家具套装数量与 ID](inventory/home-lots.csv) · [房屋注册表与费用](inventory/home-builds.csv)

## R17 祈愿清单

[三个主题池与共用五星的物品、数量和概率](docs/17-wishes.md)。拖拉机归入田园四星。

## R18 契约与家具评审

[冒险三星及坐骑集齐后的处理](docs/18-adventure.md) · [48套家具候选](docs/18-home.md) · [逐件数量和概率](inventory/home-lots-r18.csv)。R17 维持原样。
## R19 宠物评审

[八种宠物获取、技能、性能与四星候选](docs/19-pets.md)

## R20 冒险祈愿评审

[五宠物与材料分配](docs/20-adventure.md) · [35 项概率表](inventory/adventure-r20.csv)

## R21 冒险三星筛选

[更好的基岩版、Backpacks 候选与待审模组](docs/21-adventure-candidates.md)

## R22 乐事附属包

[饮酒作乐、末地乐事、下界乐事的冒险补给评审](docs/22-delights.md)

## R23 三周目核心测试版

[构建、运行、核账与未接通功能](docs/23-core.md) · [源码](src/season3/) · [测试](src/season3/test.js)
