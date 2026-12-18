# NOTE YANG Kits｜文章配套提示词与 Agent 工具箱

把 **NOTE YANG** 专栏里的实操方法、评测提示词与工作流模板，打包成**“人能一键复制、Agent 能直接执行”**的轻量公开工具包。

---

## 两种最快用法

### 方式 1：直接交给你的 AI 助手 / Agent（推荐）

如果你在用 **Claude Code、Codex、Cursor、Antigravity**，或任何支持联网读取链接的对话助手，直接把下面这句话发给它即可（以 `01` 号工具包为例）：

```text
请读取 https://raw.githubusercontent.com/leoyang1984/note-yang-kits/main/kits/01-ocean-agent-checkup/SKILL.md，按里面的步骤帮我完成一次 AI 性格基线体检，并生成记录表。
```

你也可以直接把某个 `kits/<编号>/SKILL.md` 复制到本地 Agent 的技能目录里长期复用。

### 方式 2：网页端直接复制单题提示词

在手机或浏览器打开对应工具包的 `prompts/` 目录，点击右上角的复制按钮，新建一个空白对话粘贴即可，不用再手动长按文章划词。

---

## 已收录工具包总览

| 编号 | 工具包 | 对应文章 | 适用场景 | 入口 |
| :---: | --- | --- | --- | --- |
| `07` | **Hex 自我进化语音工作流工具包** | 《别再一次性配置效率工具了：我把语音输入做成了让 AI 长期维护的自我进化项目》 | 独立 `hex-config` 仓库、`secrets.json` 隔离、7 天 `--raw` 四维体检 Skill 与 Mac/Omarchy 同步脚本 | [进入工具包](./kits/07-hex-self-evolving-workflow/README.md) |
| `06` | **编程智能体测试护栏工具包** | 《为什么别人敢同时开十几个编程智能体？决定委派半径的，是你的测试网》 | 7 步从零搭 Playwright E2E、Claude Code 双钩子防篡改脚本、Cursor/Codex Git 拦截与结账填满示范 | [进入工具包](./kits/06-agent-testing-guardrails/README.md) |
| `05` | **Hex + DeepSeek 场景化语音输入工具包** | 《别再花钱买语音输入订阅了：用 Hex 接上 DeepSeek，在 Mac 搭一套分场景 AI 听写流》 | 本地 `Qwen3-ASR 0.6B` + 按需 `DeepSeek API` 分场景润色、4 坑排雷、完整脱敏脚本与 Agent 自动装机指南 | [进入工具包](./kits/05-hex-deepseek-voice/README.md) |
| `04` | **工作流闭环诊断与“难怪”故事重构** | 《当用户变成编程代理：为什么大厂开始抢这种“越界”新人》 | 扫出无收口业务断点 + 不求人自建闭环与 15 条样本核验 + 三段式故事重构（网页/本地双端） | [进入工具包](./kits/04-workflow-loop-story/README.md) |
| `03` | **AI 异步导演三件套** | 《拆穿“一句提示出大片”：OpenAI 工程师用 AI 拍片的 3 张底牌》 | 反向拆样稿建参考规范 + 分阶段保底派活 + 独立裁判自检（网页/本地双端） | [进入工具包](./kits/03-ai-async-director/README.md) |
| `02` | **年度财富日与一页纸《操作手册》** | 《一年只花一天打理钱：350 分钟财务体检与一页纸《财富操作手册》》 | AI 陪跑四步体检 + 6 题自测 + 暴跌信与可打印一页手册 | [进入工具包](./kits/02-wealth-day-manual/README.md) |
| `01` | **AI 性格体检（OCEAN 框架）** | 《为什么调教好的 AI 过两周就变味？用大五人格给它做 5 分钟性格体检》 | 5 道边界考题 + 异构裁判打分 + JSON 巡检模板 + 基线表 | [进入工具包](./kits/01-ocean-agent-checkup/README.md) |

---

## 开源协议

仓库内所有提示词、模板与 `SKILL.md` 均采用 [MIT License](./LICENSE)，欢迎自由改写、替换业务素材或嵌入你的个人工作流。
