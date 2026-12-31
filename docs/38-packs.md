# R38  Classic UI 与农夫乐事附属清单

**R38C 更新，取代下文的表单部署与回退步骤**　已确认饮酒作乐的酒桶配方依赖专用分类页。不能直接用原 Classic UI 覆盖。原包独立保留，测试世界内只改一份表单的路由，并将旧表单备份到世界外。使用本提交的工具重新生成覆盖层，弃用旧干跑输出。R39 由龙龙在独立分支处理，不动运行服 ModAPI、LRCA、GMLIB。

## 大肥鱼本轮任务

1. 在完整包副本中执行下文的构建命令，必须包含 DrinkAndMerry_RP。确认仅此包有同路径表单，且 textures/my_button.png 存在。原表单 SHA256 为 b1f86bf291c25fcc929982c605bb45e4cbc52958578c4c435628541a9c319073。工具会拒绝缺失、额外冲突或未知版本。新 ClassicUI_XMY/ui/server_form.json 的 SHA256 应为 775ba51775b75488d0edd88947696e875179d77a92f82d82378fa24b2dcf84ef。该表单沿用原有 §c§u§s§t§o§m 标记，普通菜单走 Classic，配方页走原分类控件。先在副本检查两个分支及所有引用，保留两边署名、许可与私有修改记录。
2. 优先完成 M09 农夫乐事和 [M10 家具汉化](38b-furniture.md)（包含复核 M03 HUD）。若 M08 表单检查失败，改用 `python tools/r38_stage.py --fd-only "$worldCopy" "$newOverlay"`，只取 FD 脚本，不改包清单或 UI。若 FD 已为下文目标哈希则跳过，不重复应用。M10 独立执行。
3. 在原有测试服维护授权内，无人在线、备份可恢复且无并行维护时正常停服。先复核原件与副本一致。M08 检查通过则仅将 DrinkAndMerry_RP/ui/server_form.json 移到包树外的专属备份，保留其 chest_screen.json、纹理、脚本及其余文件。安装新 ClassicUI_XMY 和新清单。确保启用包中仅剩一份 ui/server_form.json，仍为 10 BP、11 RP。与 M09/M10 共用维护窗口，重启后核对包、脚本报错和 SB2。不要修改认证、QQ、其他插件，禁止在运行服试装 R39。
4. 手机实测钟表菜单与返回、饮酒作乐手册的食物/饮品/语言分类切换、配方前后翻页及返回、酒桶容器、农夫锅和扩展台。检查新老客户端缓存。未获手机结果写待测。菜单异常单独撤回 M08，停服移出新增 ClassicUI_XMY，恢复原清单与原饮酒表单，验证哈希及 10 BP / 10 RP 后重启。保留正常的 M09、M10。其他异常按模块独立回退。
5. 另做只读菜单盘点。报告实际 CD/Config/main.json 的按钮、命令与层级，钟表及潜行入口，XingMuYeS3、ShoppingMall、IKBank、SakuSign 实际版本和 /xmy、/sm、/xmyrecycle、/sign、/ikdor、/pray、/lvl 的注册证据。核对旧插件依赖与重复签到、重复回收风险，未核实写未知。只看配置、源码和注册信息，不触发奖励、交易或改菜单。按下文提交脱敏报告，分列已部署、已回退、未测、需桤沐操作项。

## 原始基线与通用维护要求

**追加 M10 家具简中**　见 [R38B](38b-furniture.md)。若尚未部署，可一并准备并共用维护窗口。若 R38 已经应用，仅做 M10，不重复执行旧工具。

本轮与 R37 独立，限宁波三周目测试服。沿用 R33 的备份、恢复和脱敏方式。勿覆盖 M01–M06，M07 不变。不改 QQ、GME、认证、插件或其他模组。

1. 先只读核对当前世界、两份世界包清单、实际 manifest 和启动日志。R36-02 的 10 项 Pack Stack 全部来自 behavior_packs。分别报告服务端 BP、世界 RP、实际下发和客户端显示的证据。检查已有 RP 是否也定义 ui/server_form.json，或有与 Classic UI 同 UUID 的其他包。冲突先评估，不覆盖。单列 farmersdelight:rotation 未注册警告，暂不改。
2. 取 R34 构建的 XMY-ClassicUI-2.1.0.mcpack，缺失按 docs/34-acceptance.md 重建。本轮使用独立世界 RP，不合并包，不要求手机全局启用。对包目录和清单的私有副本运行下列命令，输出必须为世界外的新目录。

   ~~~powershell
   python tools/r38_stage.py "$worldCopy" "$classicMcpack" "$newOverlay"
   Get-Content -Raw -Encoding UTF8 "$newOverlay/behavior_packs/FarmersDelight_BP/scripts/main.js" | node --input-type=module --check
   ~~~

3. 检查退出码、逐项差异和哈希。工具只生成覆盖层。唯一 BP 改动是首次欢迎窗关闭或取消后的附属列表、计数和下载提示，保留欢迎窗、手册、标签和版本信息。输出脚本 SHA256 应为 278df6d996c401791e9f24213c8c0b62a3b0d0f482bf98d9ab7c2b3c5df2ddf2。资源清单首项新增 Classic UI，原十项顺序不变。脚本或清单不符时停下核对，不绕过检查。
4. 部署和回退按前述 R38C 第 3、4 项执行。
5. 手机关闭重复的全局 Classic UI，用服务器菜单确认样式，并测经典/携带界面、冷热锅、原版及扩展台。用无 farmersdelight 标签的测试角色验证手册只领一次，退出欢迎窗无附属刷屏。老玩家无提示不足以验收，不删除玩家标签。未实测逐项标待测。
6. 从最新 origin/main 建 dsh/r38-01，仅提交脱敏 reviews/R38-01.md。列出实际部署、回滚、待测及 R33 遗留项。勿提交任何第三方原包或世界。
