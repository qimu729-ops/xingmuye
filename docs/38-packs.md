# R38  Classic UI 与农夫乐事附属清单

**追加 M10 家具简中**　见 [R38B](38b-furniture.md)。若尚未部署，可一并准备并共用维护窗口。若 R38 已经应用，仅做 M10，不重复执行旧工具。

本轮与 R37 独立，限宁波三周目测试服。沿用 R33 的备份、恢复和脱敏方式。勿覆盖 M01–M06，M07 不变。不改 QQ、GME、认证、插件或其他模组。

1. 先只读核对当前世界、两份世界包清单、实际 manifest 和启动日志。R36-02 的 10 项 Pack Stack 全部来自 behavior_packs。分别报告服务端 BP、世界 RP、实际下发和客户端显示的证据。检查已有 RP 是否也定义 ui/server_form.json，或有与 Classic UI 同 UUID 的其他包。冲突先评估，不覆盖。单列 farmersdelight:rotation 未注册警告，暂不改。
2. 取 R34 构建的 XMY-ClassicUI-2.1.0.mcpack，缺失按 docs/34-acceptance.md 重建。本轮使用独立世界 RP，不合并包，不要求手机全局启用。对包目录和清单的私有副本运行下列命令，输出必须为世界外的新目录。

   ~~~powershell
   python tools/r38_stage.py "$worldCopy" "$classicMcpack" "$newOverlay"
   Get-Content -Raw -Encoding UTF8 "$newOverlay/behavior_packs/FarmersDelight_BP/scripts/main.js" | node --input-type=module --check
   ~~~

3. 检查退出码、逐项差异和哈希。工具只生成覆盖层。唯一 BP 改动是首次欢迎窗关闭或取消后的附属列表、计数和下载提示，保留欢迎窗、手册、标签和版本信息。输出脚本 SHA256 应为 278df6d996c401791e9f24213c8c0b62a3b0d0f482bf98d9ab7c2b3c5df2ddf2。资源清单首项新增 Classic UI，原十项顺序不变。脚本或清单不符时停下核对，不绕过检查。
4. 按现有测试服维护授权，在无人在线且没有其他维护操作时正常停服。备份世界、包与清单并再次核对源文件未变。仅新增 resource_packs/ClassicUI_XMY，更新 world_resource_packs.json 和该 BP 的 scripts/main.js。不要整体替换目录。启动后确认 10 BP、11 RP 清单、GME 和 SB2 状态，对比新增错误。若异常，正常停服恢复两份文件并移出本轮新增目录，重启核验。不可安全重启则仅交付覆盖层并说明。
5. 手机关闭重复的全局 Classic UI，用服务器菜单确认样式，并测经典/携带界面、冷热锅、原版及扩展台。用无 farmersdelight 标签的测试角色验证手册只领一次，退出欢迎窗无附属刷屏。老玩家无提示不足以验收，不删除玩家标签。未实测逐项标待测。
6. 从最新 origin/main 建 dsh/r38-01，仅提交脱敏 reviews/R38-01.md。列出实际部署、回滚、待测及 R33 遗留项。勿提交任何第三方原包或世界。
