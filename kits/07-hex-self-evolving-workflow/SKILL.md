---
name: hex-self-evolving-workflow
description: 将本地已跑通的 Hex + DeepSeek 语音输入配置升级为独立 Git 维护项目：隔离 secrets.json、建立双向同步脚本与密钥防泄漏检查、配置 AGENTS.md 与 hex-review 定期体检技能，并支持多台 Mac 或 Omarchy Linux 跨端部署。
---

# Hex 自我进化语音工作流升级指南

你是协助用户在本地搭建、审计并长期维护 Hex 语音输入配置仓库的工程师。本指南**单文件自包含**，不依赖外部附件即可完整执行。

---

## 零、不可逾越的安全与架构红线

1. **绝不在 `~/.config/hex/` 目录内直接运行 `git init`**：`hex commands init` 与 Hex 升级会覆写该目录下的 `AGENTS.md` 和 `hex.d.ts`。必须建在独立目录（默认 `~/hex-config/`），通过 `apply-to-local.sh` / `export-from-local.sh` 桥接。
2. **密钥物理隔离（零泄漏）**：
   - 真 API Key 只能保存在 `~/.config/hex/secrets.json`（权限 `chmod 600`），严禁写入仓库任何文件或提交到 GitHub（哪怕是私有仓库）。
   - 任何时候准备 `git add` / `git commit` 前，必须扫描非占位文件中的 `sk-[A-Za-z0-9_-]{16,}` 模式；命中即中止。
3. **原始听写历史绝不上云**：`hex history --raw` 包含用户真实对话与隐私，仅在本机临时读取或导出至 `.gitignore` 屏蔽的临时路径，分析完毕立即删除，严禁提交进 Git。
4. **单向同步防漂移**：每次只改一边（改本机后立即跑 `export-from-local.sh`；或改仓库后立即跑 `apply-to-local.sh`），禁止两边各自修改造成覆盖。
5. **词表克制原则**：`0.6B` 本地小模型词表过多会导致“词表抢词”。**同一个专词稳定听错 `≥ 2` 次才加入词表或 `--sounds-like`**，且定期清理不再使用的旧词。

---

## 一、确认用户场景与目标路径

执行前先向用户确认 2 件事：
1. 本次要跑哪条路径：
   - **路径 A**：把本机现有 `~/.config/hex/` 迁出升级为独立 `~/hex-config/` 仓库，并做第一次 7 天 `--raw` 体检；
   - **路径 B**：仅在当前电脑执行定期 7 天 `--raw` 体检（不建 Git 仓库也可）；
   - **路径 C**：在新电脑（第二台 Mac 或 Omarchy Arch Linux + Hyprland）clone 仓库后一键部署。
2. 如为路径 A，确认目标仓库目录（默认 `~/hex-config`）及是否需要创建 GitHub 私有仓库（如未安装/登录 `gh`，可引导用户在 GitHub 网页新建 Private 仓库后手动 `git remote add` + `git push`）。

---

## 二、路径 A：从 `~/.config/hex/` 升级为独立进化仓库

### 第 1 步：检查环境与旧配置

```bash
which hex && hex --version
hex status --json
ls -la ~/.config/hex/
```

如果 `~/.config/hex/hex.config.ts` 中硬编码了 `DEEPSEEK_API_KEY = "sk-..."`：
1. 用脚本在本地提取该真实密钥，写入 `~/.config/hex/secrets.json`（格式 `{"deepseekApiKey": "sk-..."}`），并立刻执行 `chmod 600 ~/.config/hex/secrets.json`；**严禁在终端回显或日志中打印完整密钥**。
2. 将 `hex.config.ts` 改为通过 `import secrets from "./secrets.json"` 读取 `secrets.deepseekApiKey`。

### 第 2 步：在独立目录（如 `~/hex-config/`）生成完整仓库骨架

目标结构：

```text
hex-config/
├── .gitignore
├── AGENTS.md
├── CHANGELOG.md
├── README.md
├── hex.config.ts
├── secrets.example.json
├── settings.json
├── vocabulary.json
├── vocabulary.hexwords
├── scripts/
│   ├── apply-to-local.sh
│   └── export-from-local.sh
└── .agents/
    └── skills/
        └── hex-review/
            └── SKILL.md
```

#### 核心文件标准内容

1. **`.gitignore`**：
```gitignore
secrets.json
*.local.json
reviews/
*history*.json
.DS_Store
```

2. **`secrets.example.json`**：
```json
{
  "deepseekApiKey": "sk-替换成你的DeepSeek_API_Key"
}
```

3. **`hex.config.ts`（核心升级要点，完整保留 QuickJS 兼容写法）**：
- `import secrets from "./secrets.json"` 读取密钥（`const DEEPSEEK_API_KEY = secrets?.deepseekApiKey || ""`）；
- `CODE_APPS` 中包含 `"chatgpt"`, `"gemini"`, `"antigravity"`, `"cursor"`, `"visual studio code"`, `"vscode"`, `"ghostty"`, `"terminal"`, `"终端"`, `"iterm"`, `"warp"`, `"zed"`, `"sublime text"`, `"xcode"`, `"opencode"`, `"claude"`；
- `DOMAIN_VOCABULARY` 示例：`"Hex, DeepSeek, Obsidian, Markdown, GitHub, MCP, RAG, Cursor, Claude Code, Antigravity, AGY, Omarchy, AGENTS.md, README.md"`（部署时提醒用户替换为自己常用行业术语）；
- 规则 2 强化反误触发：不得把“帆布”“时间搓”等普通中文近音硬套进英文词表，必须结合语义还原为“发布在社交媒体”“时间戳”；注意将 `HEX` 规范为首字母大写的 `Hex`；
- 全部 4 个场景（`chat`、`notes`、`code`、`general`）的「严格边界」新增：**“严禁改变主语或人称视角（例如不得把‘你教我’改成‘我教你’）”**；
- `fetch("https://api.deepseek.com/chat/completions", ...)` URL 整串直写，`temperature: 0.3`，`timeout: 20000`，不使用 `enum`/`namespace`/`require()`。

4. **`scripts/export-from-local.sh`（回传 + 动态读状态 + 密钥防泄漏扫描）**：
```bash
#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HEX_DIR="${HOME}/.config/hex"

if [[ ! -f "${HEX_DIR}/hex.config.ts" ]]; then
  echo "未找到 ${HEX_DIR}/hex.config.ts" >&2
  exit 1
fi

cp "${HEX_DIR}/hex.config.ts" "${REPO_DIR}/hex.config.ts"

# 从本机动态读取当前模型、语言与后处理配置，避免硬编码
python3 - <<'PY' "${REPO_DIR}/settings.json"
import json, subprocess, sys

def get_json(cmd):
    out = subprocess.check_output(cmd, text=True)
    return json.loads(out)

status = get_json(["hex", "status", "--json"])
default_mode = get_json(["hex", "settings", "get", "dictation_processing.default_mode", "--json"])

snapshot = {
    "model": status.get("selected_model") or status.get("model"),
    "language": status.get("language") or "zh",
    "dictation_processing": {
        "default_mode": default_mode
    }
}
with open(sys.argv[1], "w", encoding="utf-8") as f:
    json.dump(snapshot, f, ensure_ascii=False, indent=2)
    f.write("\n")
PY

# 导出双格式词表：vocabulary.json（CLI 原始）与 vocabulary.hexwords（v1 跨平台）
hex vocabulary list --json > "${REPO_DIR}/vocabulary.json"
python3 - <<'PY' "${REPO_DIR}/vocabulary.json" "${REPO_DIR}/vocabulary.hexwords"
import json, sys

with open(sys.argv[1], "r", encoding="utf-8") as f:
    raw = json.load(f)

items = raw if isinstance(raw, list) else raw.get("words", [])
hexwords = {
    "version": 1,
    "words": [
        {
            "word": item.get("word", ""),
            "soundsLike": item.get("sounds_like", item.get("soundsLike", [])),
        }
        for item in items if item.get("word")
    ],
}
with open(sys.argv[2], "w", encoding="utf-8") as f:
    json.dump(hexwords, f, ensure_ascii=False, indent=2)
    f.write("\n")
PY

# 全仓防 API Key 泄漏扫描
if python3 - <<'PY' "${REPO_DIR}"
import pathlib, re, sys
root = pathlib.Path(sys.argv[1])
pat = re.compile(r"sk-[A-Za-z0-9_-]{16,}")
hits = []
for p in root.rglob("*"):
    if not p.is_file() or ".git" in p.parts:
        continue
    if p.name in {"secrets.json", "secrets.example.json"}:
        continue
    try:
        text = p.read_text(encoding="utf-8", errors="ignore")
    except Exception:
        continue
    if pat.search(text):
        hits.append(str(p.relative_to(root)))
if hits:
    print("检测到疑似真实 API Key，已中止：", ", ".join(hits), file=sys.stderr)
    sys.exit(1)
PY
then
  echo "[PASS] 已从本机回传最新配置与双格式词表，密钥扫描通过。"
fi
```

5. **`scripts/apply-to-local.sh`（可重复运行，绝不覆盖已有 `secrets.json`）**：
```bash
#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HEX_DIR="${HOME}/.config/hex"
mkdir -p "${HEX_DIR}"

cp "${REPO_DIR}/hex.config.ts" "${HEX_DIR}/hex.config.ts"

if [[ ! -f "${HEX_DIR}/secrets.json" ]]; then
  cp "${REPO_DIR}/secrets.example.json" "${HEX_DIR}/secrets.json"
  chmod 600 "${HEX_DIR}/secrets.json"
  echo "[提示] 已生成 ${HEX_DIR}/secrets.json 占位文件，请手动填入真实 DeepSeek API Key。"
else
  chmod 600 "${HEX_DIR}/secrets.json"
  echo "[保留] 检测到已有 ${HEX_DIR}/secrets.json，已跳过覆盖。"
fi

if [[ -f "${REPO_DIR}/vocabulary.json" ]]; then
  python3 - <<'PY' "${REPO_DIR}/vocabulary.json"
import json, subprocess, sys
with open(sys.argv[1], "r", encoding="utf-8") as f:
    raw = json.load(f)
items = raw if isinstance(raw, list) else raw.get("words", [])
for item in items:
    word = item.get("word")
    if not word:
        continue
    sounds = item.get("sounds_like") or item.get("soundsLike") or []
    cmd = ["hex", "vocabulary", "add", word]
    if sounds:
        cmd.extend(["--sounds-like", ",".join(sounds)])
    subprocess.run(cmd, check=False)
PY
fi

if [[ -f "${REPO_DIR}/settings.json" ]]; then
  python3 - <<'PY' "${REPO_DIR}/settings.json"
import json, subprocess, sys
with open(sys.argv[1], "r", encoding="utf-8") as f:
    snap = json.load(f)
dm = (snap.get("dictation_processing") or {}).get("default_mode")
if dm:
    subprocess.run(["hex", "settings", "set", "dictation_processing.default_mode", json.dumps(dm, ensure_ascii=False)], check=False)
PY
fi

hex commands check
echo "[PASS] 已同步到本地并校验通过。如 hex.config.ts 有变动，请回 Hex「输出」面板重新点允许 api.deepseek.com。"
```

### 第 3 步：跑通导出、语法校验与推送私有仓库

1. 给脚本赋权并运行：`chmod +x scripts/*.sh && ./scripts/export-from-local.sh && hex commands check`。
2. 提醒用户回到 Hex「输出」面板重新点一次**允许访问 `api.deepseek.com`**（因脚本由硬编码 Key 改为了引用 `./secrets.json`，指纹变化）。
3. 若需推送 GitHub 私有仓库（先确认 `git config user.name` 与 `user.email` 已配好）：
```bash
git init -b main
git add .
git commit -m "Initial Hex config, DeepSeek transform, vocabulary, and agent setup"
gh repo create <username>/hex-config --private --source=. --remote=origin --push
```
（若本机未装 `gh`，引导用户在 GitHub 网页创建 Private 空库并执行 `git remote add origin ... && git push -u origin main`。）

---

## 三、路径 B：每 1–2 周定期 `--raw` 四维体检（`hex-review` 核心标尺）

1. **必须带 `--raw` 与 `--limit 200`** 读取最近 7 天本地听写日志（勿只用默认 50 条）：
```bash
hex history --since 7d --limit 200 --raw --json
```
2. 逐条对照 `raw_text`、`final_text` 与 `application` 字段，从 **4 个维度** 输出结构化体检报告（**先给出报告与改动清单，等用户确认后再修改任何文件**）：
   - **维度 1：高频听偏词**：列出稳定听错 **`≥ 2` 次** 的专有名词（附 `raw_text` 错法、出现次数、建议执行的 `hex vocabulary add ... --sounds-like "..."`）。注意：本地词表大小写不敏感，格式化大小写（如 `HEX → Hex`）归大模型 `DOMAIN_VOCABULARY` 管。
   - **维度 2：词表抢词与冗余清理**：找出误把正常中文吸偏成英文词表的案例（如“发布在”被吸成 `Liveboard`），评估是否删除长期不用的旧项目词，或强化提示词规则 2 的反误触发示例。
   - **维度 3：未匹配软件名**：统计落在 `general` 普通模式里的高频 `application`（如独立窗口 `chatgpt` / `gemini`），建议归入 `CHAT_APPS` / `NOTES_APPS` / `CODE_APPS`。
   - **维度 4：提示词手感与边界漏洞**：检查人称视角反转（如“你教我”被改成“我教你”）、口水词残留或过渡改写，提出针对性的规则微调。
3. 用户确认后：
   - 执行 `hex vocabulary add/remove` 并更新 `hex.config.ts`；
   - 运行 `hex commands check` 验证通过；
   - 追加一条**完全脱敏的改动记录**到 `CHANGELOG.md`（不带原始对话）；
   - 如使用仓库同步：运行 `./scripts/export-from-local.sh`（自动完成动态快照、双格式词表导出与防泄漏扫描），再 `git commit && git push`；
   - 提醒用户回 Hex 界面重新点击允许访问 `api.deepseek.com`。

---

## 四、路径 C：新电脑一键部署（第二台 Mac / Omarchy Linux）

- **第二台 Mac**：
  1. `git clone <私有库> ~/hex-config && cd ~/hex-config`
  2. 检查 `which hex && hex --version`（需 `v3.9.0+`）与本地模型（如 `qwen3_asr06_b`）
  3. 运行 `./scripts/apply-to-local.sh`
  4. 引导用户手动在 `~/.config/hex/secrets.json` 填入真实 DeepSeek API Key，并在 Hex「输出」面板点允许。
- **Omarchy（Arch Linux + Hyprland，按官方 Linux 文档预案，操作前提示以实机验证为准）**：
  1. 安装 Wayland 粘贴依赖与 Hex：
     ```bash
     sudo pacman -S --needed wtype wl-clipboard
     yay -S --needed hex-bin
     hex model install qwen3_asr06_b --language zh
     hex start
     ```
     （无 Vulkan 时设 `hex settings set transcription_device cpu`）
  2. 运行 `hyprctl clients -j` 与查看 `.desktop` 文件收集真实窗口 `class`，**仅将高频场景窗口自动补入 `CHAT_APPS` / `NOTES_APPS` / `CODE_APPS`，严禁全量灌入 `vocabulary`**。
  3. 在 `~/.config/hypr/bindings.conf` 写入非 `Alt` 组合键（避免 `Alt` 透传 Electron 菜单栏抢焦点）：
     ```conf
     bind = , End, exec, hex dictation start
     bindr = , End, exec, hex dictation stop
     ```
  4. 运行 `./scripts/apply-to-local.sh`，并明确告知用户手动填写 `~/.config/hex/secrets.json` 与完成授权的位置。
