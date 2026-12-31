# R39 续测与 XP Furniture 1.0.48 缓存修复候选

本轮分开记录启动、退出存活、备份内容、菜单、家具。以 b76eb8b 为起点。不要改 OP、关闭查包或切换 LRCA。无需新建服务端。

## 先验证查包

1. 桤沐按 Esc 退出控制台选择后，核对 list 有新响应和日志时间推进。先检查剩余磁盘及每分钟错误增量，若日志持续高速增长先暂停长测，保留样本。
2. 核对在用 WnBagBackup.js 的 online 分支、权限和配置。确认 help bagbackup。仅一名真实玩家在服时，让桤沐把普通物品放到约定槽位，控制台执行 bagbackup online。空服成功提示不能作为证据。修改数量后正常退出再重连，核对控制台、日志、进程和 TPS。定时备份按配置和触发条件另测。不要写回玩家 NBT。
3. 在约定停服窗口正常 stop，复制完整 BackupIndex 和 BagDateBase，保留原件，仅在副本上用兼容工具读取。按同一账号、时间、备注对应两类索引，查找 time_uuid 对应的实际键（以在用脚本为准），解码 Base64 和二进制 NBT 核对 Inventory 槽位和数量。留意数据读取时机造成的快照滞后。失败时分开检查 onLeft、hasPlayerNbt、getPlayerNbt、提取标签与两次写入。不要在运行库上开第二个读写器。仅汇报脱敏结果。GUI 留给已有管理员单测。
4. 确认启动和退出后日志是否新增原生异常，记录与家具报错分开。Status 8000/8001 单列。

## 家具候选补丁

只修改离线输出。使用 Python 3.9+ 与 Node 22+，在仓库根目录执行。INPUT 为原版或 R38B 生成的 BP/scripts/main.js，OUTPUT 为不存在的新 JS 文件。哈希不匹配就停止。

~~~text
python tools/r39fix/fix.py INPUT OUTPUT
node tools/r39fix/check.cjs INPUT OUTPUT
~~~

- 原版生成结果 8ce4945eb1756e66d1d9ee56b1f738a284a939d08758a35420a2c37dba4581ac
- R38B 生成结果 cd5ddc8e2f3c6d2c9976c2886e790b4bbb8ef3b0348eeabce455cfdb819f97d5

旧实现通过 beforeEvents.playerLeave 的事件本身取 id，且每次 playerSpawn 追加玩家。改为即时获取有效玩家和组件，并保护两处直接解引用。模拟覆盖退出、同 ID 重连、重生、第二名玩家与组件失效。未验证 BDS 上的性能、延迟回调、其他实体或所有 dimension 错误。

先保留未改原件，R38B 必须从原件生成，再对汉化 JS 应用本工具，不能反过来覆盖。只在获准维护窗口备份后停服替换对应脚本，保留回退文件，单独记录改动。比较等时长空服、进服、手持物品、家具交互、退出重连和重生的新增错误与 TPS。若新异常或交互退化，停服还原这次替换。不要清空日志或靠吞异常过验收。
