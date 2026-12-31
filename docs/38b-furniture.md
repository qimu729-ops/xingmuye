# R38B · M10 家具简体中文

宁波三周目测试服，XP Games Furniture 1.0.48。原包无 zh_CN。沿用 R38 备份与停服范围。不得覆盖世界、重装原包、修改现有玩法或开启其他功能。

1. 从最新 origin/main 读取 tools/r38_furniture.py 和同目录 furniture_zh_CN.lang。在独立副本找到实际家具 BP/RP 根目录，在包外指定全新输出目录。

   ~~~powershell
   python tools/r38_furniture.py "$bp" "$rp" "$out"
   if ($LASTEXITCODE -ne 0) { throw 'Stage failed' }
   Get-Content -Raw -Encoding UTF8 "$out/BP/scripts/main.js" | node --input-type=module --check
   if ($LASTEXITCODE -ne 0) { throw 'Syntax check failed' }
   ~~~

2. 预期仅五个文件。BP、RP 各新增 texts/zh_CN.lang 并在 texts/languages.json 追加 zh_CN。BP/scripts/main.js 仅汉化家具设置表单九处硬编码标签，各语言客户端均显示中文设置。不要修改设置值、活动索引、商人或昆虫开关。RP 2103 个键，BP 2 个键。原始空白实体名保留。版本或哈希不符应对照本地补丁，不绕过检查。
3. 先在副本上核对 M03 HUD 名称映射。若仍为英文，用已有生成器加入家具中文来源，只接受可解释的家具名称变化。其余映射、玩家自定义名、解析逻辑必须不变。无法隔离变更时不动 M03，报告残留。不要合并包。
4. 按 R38 维护条件备份后停服。核实线上源文件与构建输入一致，按 BP、RP 对应目录仅复制上述文件及已核准的映射差异，启动后检查包栈和内容错误。出现异常恢复备份，移出本轮新增文件。若已完成 M08/M09 不再重复部署。
5. 简中手机验证创造栏分组、家具工作台搜索、橡木衣柜和储物柜、空洒水壶、交互提示、家具锤、指南翻页、设置菜单及 HUD。分别记录新下载和旧客户端重连结果。若旧缓存未刷新，先查清关联版本与依赖再提版本方案，不删除玩家存档或全局包。未实测单列。
6. 按 R38 约定提交脱敏结果到 dsh/r38-01 分支的 reviews/R38-01.md 或补充 reviews/R38-02.md，包含五文件哈希、HUD 结果和实际部署状态。无需上传私有包和脚本原文。
