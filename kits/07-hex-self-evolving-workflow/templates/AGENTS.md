# Hex 配置仓库操作契约（AGENTS.md）

本仓库托管跨设备共享的 Hex 语音输入配置、场景化 DeepSeek 润色脚本、双格式个人词表与演进记录。使用 Claude Code 时可在同目录同步保留一份同名 `CLAUDE.md`。

---

## 一、安全红线（绝对禁止越界）

1. **绝不提交密钥**：真 DeepSeek API Key 仅存放在本机 `~/.config/hex/secrets.json`（权限 `chmod 600`），严禁写入仓库内任何文件或提交至 Git。
2. **绝不提交原始听写历史**：`hex history` 返回记录包含用户真实隐私与对话，仅在本机临时读取分析，分析完立即清理，严禁导出进 Git。
3. **不在 `~/.config/hex/` 直接建仓**：Hex 升级及 `hex commands init` 会覆写该目录下的 `AGENTS.md` 与 `hex.d.ts`。所有改动在本独立仓库与 `~/.config/hex/` 之间通过 `scripts/` 桥接。
4. **单向同步原则**：每次只改一边——改了本机设置/词表后立即执行 `./scripts/export-from-local.sh`；改了仓库文件后立即执行 `./scripts/apply-to-local.sh`。禁止双边各自修改导致覆盖漂移。

---

## 二、SOP 1｜新机应用探测与部署（Mac / Omarchy Linux）

1. 检查操作系统与 Hex 环境（`which hex && hex --version`、`hex status --json`）。
2. 如为 Omarchy（Arch Linux + Hyprland），先确认 Wayland 粘贴依赖 `wtype`、`wl-clipboard` 与 `hex-bin`，并提醒在 `~/.config/hypr/bindings.conf` 使用不带 `Alt` 的按键绑定（推荐 `bind = , End, exec, hex dictation start` + `bindr = , End, exec, hex dictation stop`）。
3. **分层探测本机应用**：
   - **场景路由自动补齐**：查看 `hex history` 中的 `application`（Mac）或运行 `hyprctl clients -j` 及扫描 `.desktop`（Linux），将常用聊天、笔记、开发/AI 窗口名补进 `CHAT_APPS`、`NOTES_APPS`、`CODE_APPS`。
   - **语音词表克制原则**：严禁把探测到的软件名全量灌入 `vocabulary`，避免 0.6B 模型词表抢词。
4. 运行 `./scripts/apply-to-local.sh` 与 `hex commands check`，提醒用户手动填入 `~/.config/hex/secrets.json` 并在 Hex「输出」面板点允许访问 `api.deepseek.com`。

---

## 三、SOP 2｜定期听写复盘与迭代（配合 `hex-review` Skill）

1. 必须执行完整原始对照命令（不要省略 `--raw` 与 `--limit 200`）：
   ```bash
   hex history --since 7d --limit 200 --raw --json
   ```
2. 按 `.agents/skills/hex-review/SKILL.md` 从「高频听偏词（错 ≥ 2 次才入词表）」「词表抢词」「未匹配软件名」「提示词边界漏洞」四个维度给出分析报告，**等用户确认后再改动**。
3. 改动后执行 `hex commands check`，记入脱敏 `CHANGELOG.md`，运行 `./scripts/export-from-local.sh`（自动动态读取模型 ID 与执行防泄漏扫描），再提交推送。
4. 提示用户：若 `hex.config.ts` 有变动，须回 Hex「输出」面板重新点一次允许访问 `api.deepseek.com`。
