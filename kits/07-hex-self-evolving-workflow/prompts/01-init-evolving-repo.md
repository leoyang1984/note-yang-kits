# 提示词 01｜从现有 ~/.config/hex/ 升级为独立进化仓库（本地 AI 助手）

在你的代码编辑器或终端 AI 助手（Claude Code / Codex / Cursor / Antigravity）里打开或新建专门放配置仓库的目录（例如 `~/hex-config/`），复制发送下方提示词：

```text
请阅读 https://raw.githubusercontent.com/leoyang1984/note-yang-kits/main/kits/07-hex-self-evolving-workflow/SKILL.md，按「路径 A」帮我完成以下工作：
1. 检查我本机 ~/.config/hex/ 的现有配置；如果 hex.config.ts 里还硬编码着 DeepSeek API Key，请帮我静默抽离到 ~/.config/hex/secrets.json 并设好 chmod 600 权限，把 hex.config.ts 改为从 ./secrets.json 读取。
2. 在当前独立仓库目录生成 .gitignore、secrets.example.json、AGENTS.md、CHANGELOG.md、README.md、scripts/apply-to-local.sh、scripts/export-from-local.sh 以及 .agents/skills/hex-review/SKILL.md（切勿在 ~/.config/hex/ 里直接 git init）。
3. 运行 ./scripts/export-from-local.sh 与 hex commands check 确认无误且无密钥泄漏后，帮我初始化 Git 并指导或推送到 GitHub 私有仓库。
4. 最后提醒我回到 Hex 界面重新点击允许访问 api.deepseek.com。
```
