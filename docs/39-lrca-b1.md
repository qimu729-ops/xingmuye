# R39 · LRCA B1 Windows x64 隔离验收单

当前状态为编译通过、静态检查通过、BDS 加载待测。只在独立实例验证，不部署到宁波运行服。R38C 是另外一项工作。

## 交付与证据

- 上游 [GroupMountain LRCA v1.13.0](https://github.com/GroupMountain/GMLIB-LegacyRemoteCallApi/tree/4fa22e0cb324763a7cf2f559537785d885e0b141)。B1 是星沐野自编测试版，保留同名 DLL、插件名和原 JS 接口路径。版本 1.13.0+xmy.b1。
- 第一次发现 Item 头不完整和 RecipeIngredient 不可复制。第二次在 bedrockdata 锁等待后超时，未编译。第三次启用 xmake 详细模式串行安装，沿用 26.60.14 声明，改用预分配的有序配方材料，移除旧 ItemInstance 默认构造和 ItemDescriptor 拷贝构造补丁。
- [Windows 构建 52955577960](https://github.com/qimu729-ops/xingmuye/actions/runs/52955577960) 使用提交 692d67d172b1f1b6bb3ebea46ecac490c55d9778。x64 Release，DLL 1,703,936 字节，SHA256 为 FE89C90227BCE2F35C7A928148C10530E06DF1ED22D622CE34224E88111F952D。公开 Actions 的短期附件已加密，只用桤沐提供的本地测试包。不要下载第三方同名 DLL。
- 对照四个官方发布包导出表，LeviLamina 26.60.14 为 56/56，LegacyRemoteCall 0.23.0 为 4/4，iListenAttentively 0.18.0 为 45/45，GMLIB 26.60.0 为 17/17。普通及延迟导入没有 ModAPI.dll。ItemDescriptor 赋值走 LL，未导入旧 ItemStackBase 默认构造，MobEffect 表签名对应 39。bedrock_runtime.dll 仍有 246 项必须在实际运行环境验证，未声称 FTL 归零。
- C++ 字面量注册点从 210 降为 199，不含宏展开等动态导出。只移除 8 个 GMLib_ModAPI 配方导出和 GMLIB_API 的 unregisterRecipe、registerCustomShapelessRecipe、setCustomPackPath。新 JS 包装遇到这些调用会报明确错误。206 个绑定通过模拟加载，不等于服务器实测。

## 大肥鱼执行顺序

1. 先完成 R38C。取得桤沐提供的测试包后核验外层哈希，解压到私有新目录，校验 SHA256SUMS.txt 及 DLL 哈希。无包时只准备环境。不得从公开源码分支提取运行服配置。确认 D 盘余量和内存，空间不足则停止副本创建并报告。
2. 使用独立目录、全新空世界、回环绑定、独立端口、独立配置和测试数据库。先确保 mods、plugins、worlds、数据目录和备份路径均不指向运行服，特别注意原有 Junction。禁用真实 QQ、SB2、外部面板、线上备份、支付与自动更新，绝不操作运行服目录和 PID。先复测未改基线，记录版本、FTL 和原有警告。目标 BDS 1.26.60.6，LL 26.60.14，runtime data server.21。
3. 停止副本后将旧 LRCA 和独立 ModAPI 移至副本加载路径之外，仅从测试包 mods 内复制 GMLIB-LegacyRemoteCallApi 整个目录，含 lib 与 manifest。不要用 tooth 安装。检查先前插件是否自带旧包装副本，先记录，不批量改写。启动最小依赖组合，检查 XMY B1 日志、加载与启用、进程模块、所有 FTL、缺失符号、未捕获异常和正常停服、再次启动。若崩溃即停，保留首个错误上下文，不在运行服排查。
4. 逐步加回 LSE、OnePAPI、GwChat、GwNickName、侧栏、邮件称号、PLib、WnBagBackup、IKDungeon 和启用资源包修复的 GME。验证真实 ll.imports、四个 PAPI 变量、聊天与气泡、昵称、实体名称、状态效果、有序配方调用。背包读写及恢复只允许合成测试账号与临时数据库。确认不存在旧包装调用被移除的接口。
5. 用副本核实 GME 的行为，检查资源包栈、M03 HUD、M08 酒桶分类与钟表、M09 和 M10。手机无缓存下载、出生、重连须有实际客户端证据。没有独立手机接入路径就标待测，不新增公网入口，不触碰正式玩家。离线测试结束停掉副本。
6. 从最新 main 建 dsh/r39-01，仅提交脱敏 reviews/R39-01.md。列明对照组与 B1 各自 FTL 数和类型、第一处阻塞、测试覆盖、回退与剩余风险。不得提交 DLL、原始日志、世界、账号或密钥。不要向 main 推送。

## 复现

私有工作目录克隆上述官方源码到 lrca 并检出固定提交，保证干净。使用 astra/r39-b1 分支的 src/r39/prepare.py lrca（Python 3），运行 node src/r39/wrapper.test.cjs lrca。按 .github/workflows/r39.yml 使用 Windows x64、LLVM 22、xmake、MSVC 与 Windows SDK 构建。无需执行封装加密步骤即可在本机检查 bin 目录。源码保留上游 LICENSE，测试包不含 BDS、SDK 或运行服资料，不对外发布。
