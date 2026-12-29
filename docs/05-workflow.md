# 05　协作流程

1. 桤沐决定体验和取舍，Astra 维护需求、接口、核心代码与集成。大肥鱼在宁波做环境核验、复现与指标采集。其他模型按单项议题独立审查。上列为分工建议，不代表已连接。
2. 一个改动一个分支，例如 feature/001-encounter。每轮输入给出需求编号、基线提交或评审稿版本、必要事实和一个问题。评审先盲审，不附其他模型的结论。无源文件时标明仅设计审查。
3. Claude 网页端可只上传 reviews/001.md，或在已授权的 GitHub 集成中只选该文件。无须读旧包。回传评审结果时注明模型、基线、反例、最小验证与未知项。评审意见不等于已执行或正式需求。
4. Astra 按证据逐条采纳、拒绝或留待实测。分歧由能区分观点的最小实验解决。结论写入 docs/04-changes.md。大肥鱼只回去敏结果，不上传玩家数据、访问凭据、私有资源或整份原始日志。
5. 合并前核对 git diff --cached --stat 和具体差异。仅推送 collab 的审查文件和可分发自研代码。云端优先私有仓库。禁止附带原件、旧配置、编译依赖和未授权素材。正式重启、删档、回档与批量改资产单独授权。

参考 [Claude GitHub 集成](https://support.claude.com/en/articles/10167454-use-the-github-integration) 与 [GitHub 文件限制](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)。
