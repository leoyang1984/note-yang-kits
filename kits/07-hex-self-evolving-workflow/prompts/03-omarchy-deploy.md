# 提示词 03｜第二台 Mac 或 Omarchy 新电脑一键部署指令

在全新电脑拉取你的私有 `hex-config` 仓库后，在仓库目录打开 AI 助手窗口发送：

```text
请阅读当前仓库的 AGENTS.md 和 README.md，帮我在这台新电脑上完成 Hex 语音工作流部署：
1. 先检查本机操作系统（macOS 还是 Omarchy Arch Linux + Hyprland），确认 Hex 与中文语音模型（qwen3_asr06_b）是否就绪；
2. 如为 Mac，探测我常用的聊天、笔记、开发与 AI 工具窗口名，建议需要补齐的路由分类，然后运行 ./scripts/apply-to-local.sh（切勿全量灌入词表，只补场景路由）；
3. 如为 Omarchy（Arch Linux + Hyprland），按文档安装 wtype 与 wl-clipboard 等依赖，用 hyprctl clients -j 探测窗口 class 补齐场景路由，运行 ./scripts/apply-to-local.sh，并在 ~/.config/hypr/bindings.conf 帮我配置不带 Alt 的听写快捷键（bind / bindr）；
4. 最后明确告诉我需要手动在 ~/.config/hex/secrets.json 填入 DeepSeek API Key，以及回到 Hex 界面点击允许访问 api.deepseek.com 的位置。
```
