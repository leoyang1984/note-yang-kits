# 07｜Hex 自我进化语音工作流工具包（长期维护 × 跨端同步）

本工具包配套专栏文章《别再一次性配置效率工具了：我把语音输入做成了让 AI 长期维护的自我进化项目》，承接 [`05-hex-deepseek-voice`](../05-hex-deepseek-voice/README.md)，帮你把一次性的单机听写脚本，升级为**密钥隔离、可定期由 AI 审计 `raw_text` 历史、并支持多台电脑同步的长期个人工程项目**。

---

## 30 秒快速上手

### 方式 1：交给本地 AI 助手自动升级（推荐）

适用工具：**Claude Code、Codex、Cursor、Antigravity**。

新建或打开你的独立配置仓库目录（例如 `~/hex-config/`），把下面这句话发给它：

```text
请读取 https://raw.githubusercontent.com/leoyang1984/note-yang-kits/main/kits/07-hex-self-evolving-workflow/SKILL.md，按里面的步骤帮我把本机现有的 ~/.config/hex/ 升级为独立 Git 仓库，做好 secrets.json 密钥隔离，并完成第一次 7 天原始听写体检。
```

### 方式 2：单机 / 网页版对话助手极简用法

如果你只用网页版 AI，也不打算建 GitHub 仓库：

1. 在终端导出近 7 天原始对照记录（用完记得删除）：
   ```bash
   hex history --since 7d --limit 200 --raw --json > ~/Desktop/hex-7d-history.json
   ```
2. 挑出几条 `raw_text`（原始听写）和 `final_text`（润色输出）对不上的片段（手动去掉隐私信息）。
3. 打开 [`prompts/02-weekly-raw-review.md`](./prompts/02-weekly-raw-review.md)，连同片段一起粘进网页对话框，拿到建议后回本机执行 `hex vocabulary add` 或更新 `hex.config.ts` 并运行 `hex commands check`。

---

## 两条适用路径对比

| 你的使用场景 | 推荐跑哪几步 | 核心产出 |
| --- | --- | --- |
| **单台 Mac（不建云端仓库）** | `prompts/02-weekly-raw-review.md` + 定期清理词表 | 每 1–2 周扫出高频听偏词与漏网应用 |
| **Mac 长期维护 / 多机同步（Mac ↔ Mac 或 Mac ↔ Omarchy Linux）** | `SKILL.md` 全流程 + `templates/` 完整仓库骨架 | 独立 `hex-config/` 私有仓库 + 密钥物理隔离 + `AGENTS.md` / `hex-review` Skill |

> 注：Omarchy（Arch Linux + Hyprland）部署脚本与快捷键写法基于 Hex 官方 Linux 文档编写，执行时请以本机 `hyprctl clients -j` 实际窗口名称为准。

---

## 目录清单

- `SKILL.md`：单文件自包含技能（给本地 AI 助手直接读取执行）
- `prompts/01-init-evolving-repo.md`：从现有 `~/.config/hex/` 迁出建仓与密钥抽离指令
- `prompts/02-weekly-raw-review.md`：每 1–2 周 4 维 `--raw` 体检指令
- `prompts/03-omarchy-deploy.md`：第二台 Mac / Omarchy 新机一键部署指令
- `templates/`：
  - `.gitignore` / `secrets.example.json`
  - `hex.config.ts`（已升级为从 `./secrets.json` 读取密钥 + 补齐防人称反转与 `chatgpt`/`gemini` 路由）
  - `AGENTS.md` / `hex-review-SKILL.md`
  - `apply-to-local.sh` / `export-from-local.sh`
  - `filled-example-7d-review.md`（7 天 48 条体检报告与 `CHANGELOG.md` 填满示范）
