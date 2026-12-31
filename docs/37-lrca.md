# R37 · 方案 B 可行性评估

桤沐委托大肥鱼先判断，能否在不加载独立 ModAPI 的情况下，用精简 LRCA 保留星沐野现用功能。仅做只读调研。下文构建和验收均供后续参考，本轮不安装、不编译、不改插件、不重启、不接入 QQ。方案 A 仅作为备选记录阻塞点。

## 审核需要的证据

- 以当前实际加载清单为准，与 R36 的 50 个 mod 对账。按插件列出保留、可移除、需替代和未知依赖，给出文件相对路径、行号或导入项。分别判断旧 DLL 的二进制依赖和业务实际需要。
- 对照官方 LRCA v1.13.0 的 xmake.lua、Global.h、Entry.cpp、LegacyModApi.cpp、CompatibilityApi.cpp、PlaceholderApi.cpp 和 McDefinitions.cpp，列出解除 ModAPI 依赖的最小改动。查清保留模块是否间接引用 ModAPI。核实去掉注册模块后仍需解决的符号。
- 重点追踪 OnePAPI、GwChat 气泡与格式化、昵称、侧栏和背包相关调用。列出必须保留的导出名、参数、返回语义及验证办法。无法确认的动态调用单列，给出最小后续验证步骤。
- 结论选可行、有条件可行、不可行或证据不足。说明阻塞项、可能损失的功能、预估工作量和下一步建议。不得把静态分析写成已通过运行验收。
- 从最新 origin/main 新建 dsh/r37-01，仅提交脱敏的 reviews/R37-01.md，核对差异后推送该分支，不推 main。回传提交号、结论和待确认项。

## 给大肥鱼的第一阶段任务

仅对宁波测试服做只读盘点。在独立工作目录报告以下信息，禁止将令牌、玩家资料、原始日志和私有包提交到仓库。不停服、不改运行目录、不启动第二个带真实 QQ 的实例。

1. 核实 BDS、LL、GMLIB、ModAPI、LRCA、LegacyRemoteCall、iListenAttentively 的实际版本和来源。记录实际加载的 bedrock_runtime_data 路径、字节数和 SHA256。若有多份，区分磁盘副本与加载证据。
2. 对现用插件逐个检查 manifest、原生 DLL 导入、脚本 require、ll.import(s)、hasExported 和封装库实际调用。分别列出调用方、具体接口、业务用途、硬依赖或可选、验证方式。动态调用无法排除时标成未知。特别查自定义物品、方块、创造栏、配方注册、药水效果、浮空文字和 PAPI。仅安装脚本库不算实际使用。
3. 核实 D 盘余量和 xmake、clang-cl、MSVC、Windows SDK、GMLIB SDK 可用性。报告版本与缺口，先不安装工具或执行上游构建脚本。
4. 提交脱敏报告到独立审核分支。给出推荐路线和证据，保留未知依赖清单，不直接修改 main。

## 技术依据

[R36 启动快照](https://github.com/qimu729-ops/xingmuye/blob/7f167ae1bb8c0f0e4d2c8a10ab2962135c399e04/reviews/R36-02-logs/20261231-1028-latest-startup.txt) 的 28 行 FTL 每两行组成一条记录。ModAPI 11 条，LRCA 3 条，两项重叠。下表对照 LL v26.60.14 的 src/common/common/mc/world 头文件，属于静态分析。

| 缺失符号 | 调用方 | 差异及处理方向 |
|---|---|---|
| Item::initServer | ModAPI | ItemDocument 从 v1_26_30 变为 v1_26_50，核对完整覆盖签名 |
| Item::initClient | ModAPI | 同上，另核对图标回调类型 |
| Item::executeEvent | ModAPI | 新增 HandSlot，传递真实手槽 |
| Item::calculatePlacePos | ModAPI | ItemStackBase、Actor 参数改为常量引用，核对继承与虚表 |
| Item::_calculatePlacePos | ModAPI | 同上，同时检查基类实现 |
| ItemDescriptor::operator= | 两者 | 旧返回 void，新声明返回引用且标 LLAPI，检查旧兼容定义与 LL 导出 |
| ItemStackBase 默认构造 | 两者 | 新声明标 LLAPI，检查导入库和 LRCA 的 McDefinitions.cpp，不能只看同名 |
| CreativeItemEntry 构造 | ModAPI | 新头文件参数形态相近，标 MCNAPI，必须确认实际可链接性及上游替代实现 |
| VanillaItems::registerItems | ModAPI | 新增 IEducationOptions，核对注册钩子传参 |
| Recipe::itemValidForRecipe | ModAPI | 新增 CraftingContext 指针，核对自定义配方和原版委托 |
| Recipes::init | ModAPI | 新增 IAssetLoadWorkQueue 和 IEducationOptions，检查加载顺序 |
| MobEffect::mMobEffects | LRCA | DenseEnumMap 容量 38 变 39，优先使用新头文件声明，检查枚举边界 |

## 构建路线

- 如果只使用占位符、浮空文字及少数 GMLIB 接口，优先验证从 LRCA 拆出所需导出。分离 LegacyModApi 注册、头文件和链接依赖，逐一检查 CompatibilityApi。旧二周目 GwChat 还引用 StaticFloatingText、DynamicFloatingText。保留原接口名和返回语义。确认所有调用方都能运行后才考虑停用独立 ModAPI。
- 若有硬依赖或无法排除动态调用，走完整路线。以 [ModAPI 官方开发提交](https://github.com/GroupMountain/ModAPI/tree/a1c71cfc5ed4cb52f8860c1ed9d887fb26e2632e) 为起点，先在独立环境复现该提交的构建说明，再移植到 LL 26.60.14。用同一构建产出的头文件、导入库和 DLL 重编 [LRCA v1.13.0](https://github.com/GroupMountain/GMLIB-LegacyRemoteCallApi/tree/v1.13.0)。固定依赖，排除旧 26.51 SDK 混入。不得仅删 manifest 依赖、跳过哈希校验、造空函数或压掉错误日志。
- [开发分支构建规则](https://github.com/GroupMountain/ModAPI/blob/a1c71cfc5ed4cb52f8860c1ed9d887fb26e2632e/rules/linkrule.lua) 对原生方块目录输入有硬校验。xmake 固定 LL 26.60.5，分支要求 server.17。[目标 LL](https://github.com/LiteLDev/LeviLamina/blob/v26.60.14/lip.toml) 指向 server.21。先比较目录生成结果、符号和实际使用的接口，再决定是否支持新输入。差异本身不能证明运行时不兼容。

| 官方解压后文件 | 字节 | SHA256 |
|---|---:|---|
| server.17 | 36287528 | 61d5ecbf68787768384665e6e878bd6cdcbe81c5af33c803567e7e97692072ba |
| server.21 | 36287528 | 0608f98a843c7227967455a8d4db73cd2efaed526c7e63a603de073c18c3d191 |

## 隔离验收建议

先空世界再用脱敏世界副本。禁止连接真实 QQ、生产数据库或共用存档。对照旧版检查启动与正常关闭、原有缺失符号及新增错误、实际导出与调用结果。覆盖聊天、气泡、昵称、侧栏、余额变量、效果、创造栏、配方、物品放置、背包重登和存档重启。记录未测项目，区分原有 CrashLogger、认证等待和面板错误。正式切换前保留成套 DLL、配置和世界备份并验证回退。

自编版本标注上游提交与本地补丁。按实际许可证审查发布与网络使用义务。公开材料不含 BDS、受限 SDK、私有模组、世界和凭据。
