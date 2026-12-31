# R34　R33 后续验收

> 历史任务。仅被点名才回复的限制已撤销。当前聊天与主动社交要求见 [R35](35-chat.md)。

依据桤沐转交的 R33-01 摘要。尚未独立复核 VPS 文件。保留当前测试服运行状态。GME 实测生成的是 v5 配置，保留该版本及唯一下载修复开关。M01–M06 已报告部署，不重复应用，不合并包，不改 M07。先测现状。以下工作可并行，不能写 GitHub 不影响本地测试。

## 1　优先手机进服

第一次用没有缓存本服资源的客户端，关闭旧整合包的全局激活，不删存档和个人包。记录下载提示、进度、完成、出生、模组物品贴图、重连是否重复下载。若卡住，记时间、界面阶段和等待时长，对齐服务端同时间的连接、出生、断开和内容错误。保留现场，不直接回退。若已缓存，本次只能证明可进服。由于 GME 单独阶段缺少手机对照，成功也只能验证当前组合。

进服后原版工作台、扩展台、冷热锅按 R33 验收，再验证 HUD、农场中文及背包。存量商人和背包样本缺失记未测。只有观察到旧资源缓存问题才单独规划版本与依赖调整。

## 2　Classic UI 可复现构建

在最新 main 的独立工作目录运行。不要切走或覆盖未推送的报告分支。使用 Node 24，下载到新的临时目录。脚本固定输入与输出 SHA256，保留上游 19 个包文件、许可和来源。校验失败就停止，勿绕过。此步骤不安装资源包。

~~~powershell
$dir = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
$src = Join-Path $dir.FullName 'Classic33.zip'
$dst = Join-Path $dir.FullName 'XMY-ClassicUI-2.1.0.mcpack'
Invoke-WebRequest -Uri 'https://codeload.github.com/DryanFTH/CustomServerUI/zip/0b6a60aef8413cb71b3388c601a5d666c4c96c0b' -OutFile $src -UseBasicParsing
node ./src/classic-ui/build.js $src $dst
if ($LASTEXITCODE -ne 0) { throw 'Classic UI build failed' }
Get-FileHash -LiteralPath $dst
~~~

目标 09df3ce0308c6f3bb1549cabd3e814ca9cb5452dd9caa8d8d5cad0162f92ed51。先完成无 Classic UI 对照，再由手机单独启用，记录实际生效顺序，确认界面确有变化，分别测试经典与携带模式。不要替换服务器十对包。

## 3　群聊验证准备

旧私有桥接存在 WS SDK 发送和 HTTP 调用两条路径。先在副本追踪正常 @ 进入、生成、回复和启动检查的实际调用，区分必要接口和可选工具。核对 0.4 的会话创建、事件订阅、取消与重连，使用合成事件和模拟发送端，不连真实群。不能凭旧版本号断言不可用，也不要向维护会话注入群消息。

优先离线验证独立低权限实例方案。只订阅专用会话，不复用维护配置、历史或工具。测试陌生群、非点名、机器人自身、重复事件、断线重放、管理命令拒绝。确认不需要 HTTP 时不开新服务。若确需回环 HTTP 或修改现有配置，列明依据、权限、回退和待授权项。继续遵守 R33 隔离要求。未能隔离则不要接入。实测由桤沐发起，不主动向群发消息。本机 QQ 退出仅在宁波准备就绪后短时进行。

## 4　报告

保留原报告提交和分支。已获授权并在 VPS 完成 GitHub 本机登录后，先核对 origin 与待推送范围，人工检查仅含脱敏报告，从原工作目录执行 git push -u origin dsh/r33-01 。若无权限保留本地，无需反复尝试。后续按 R33 模板记录实测，禁止提交包、凭据、会话、群消息和原始日志。
