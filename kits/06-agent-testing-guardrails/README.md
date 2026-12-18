# 06｜编程智能体测试护栏工具包（E2E + 防篡改双钩子）

> 配套专题：《为什么别人敢同时开十几个编程智能体？决定委派半径的，是你的测试网》

把「六层测试防线选型、Playwright 7 步从零搭 E2E、Claude Code 双钩子防篡改脚本（`PreToolUse` + `Stop`）以及 Cursor / Codex Git 兜底脚本」打包成即拿即用的公开工具包，帮你把 AI 编程从“人肉盯着改一行”升级到“让它自己跑通验收再交卷”。

---

## 两种最快用法

### 方式 1：直接交给你的 AI 编程助手（推荐）

如果你正在用 **Claude Code、Codex、Cursor 或 Antigravity**，直接把下面这句话发给它，它会自动盘点关键用户旅程、配置独立端口与测试库、生成 `e2e/` 用例并按你的工具类型装上防篡改护栏：

```text
请读取 https://raw.githubusercontent.com/leoyang1984/note-yang-kits/main/kits/06-agent-testing-guardrails/SKILL.md，按里面的步骤帮我的项目盘点关键用户旅程、配好 Playwright 端到端测试与防篡改护栏。
```

### 方式 2：按文件手动复制配置

| 文件 | 用途 | 适用对象 |
| --- | --- | --- |
| [SKILL.md](./SKILL.md) | 单文件完全自包含执行指令（含 6 层防线、7 步法、脚本源码与结账示范） | Claude Code / Codex / Cursor / Antigravity |
| [prompts/01-e2e-7-step-bootstrap.md](./prompts/01-e2e-7-step-bootstrap.md) | 7 步搭 Playwright E2E 的一键复制中文提示词 | 还没建端到端测试的项目 |
| [prompts/02-unit-bugfix-property-prompts.md](./prompts/02-unit-bugfix-property-prompts.md) | 单测给样例、修 Bug 先复现、基于属性测试不变量三合一提示词 | 日常防 AI “自己考自己” |
| [templates/claude-settings.hooks.json](./templates/claude-settings.hooks.json) | Claude Code `.claude/settings.json` 双钩子配置（`PreToolUse` + `Stop`） | Claude Code 用户 |
| [templates/protect-e2e.sh](./templates/protect-e2e.sh) | 拦截擅改 `e2e/` 目录的 `PreToolUse` 脚本（不依赖 `jq`，只用 `python3`） | Claude Code 用户 |
| [templates/run-smoke-e2e.sh](./templates/run-smoke-e2e.sh) | 每轮收工自动跑冒烟测试的 `Stop` 脚本（含 `stop_hook_active` 防死循环） | Claude Code 用户 |
| [templates/pre-commit-protect-e2e.sh](./templates/pre-commit-protect-e2e.sh) | Git `pre-commit` 拦截 `e2e/` 变更脚本 | Cursor / Codex / 通用 Git 仓库 |
| [templates/filled-example-checkout.md](./templates/filled-example-checkout.md) | 电商结账场景完整填满示范（旅程、样例、交叉断言、属性约束） | 照抄写法与断言颗粒度 |

---

## 动手前记住这 4 个坑

1. **测试目录必须统一为 `e2e/`**：Playwright 默认生成 `tests/`，但防改测试钩子默认守卫 `e2e/`；启动提示词里已显式要求放进 `e2e/`，装完请核对路径一致。
2. **先搭好套件再开拦截钩子**：务必在 `e2e/` 核心用例跑通后再启用 `protect-e2e.sh`（并记得运行 `chmod +x .claude/hooks/*.sh`），否则你和 AI 补写新测试时会被反复打断。
3. **`Stop` 钩子必须检查 `stop_hook_active`**：如果冒烟测试因环境问题一直失败，没有 `stop_hook_active` 判断会让智能体陷入无限返工死循环；本包脚本已内置该保护。
4. **工具钩子拦不住 `sed` 等命令行**：`PreToolUse(Edit|Write)` 拦截编辑工具，拦不住终端命令直接改文件；务必在 GitHub / GitLab 等仓库平台配置 CI 全量跑测，并对修改 `e2e/` 目录的 PR 强制人工审核。
