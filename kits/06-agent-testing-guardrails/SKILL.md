---
name: agent-testing-guardrails
description: 为编程智能体（Claude Code / Codex / Cursor / Antigravity）搭建可自主运行、防作弊的测试与验收护栏：盘点核心用户旅程、配置隔离的 Playwright E2E（e2e/ 目录）、补全单测样例与属性测试防线，并部署 Claude Code 双钩子或 Cursor/Codex Git pre-commit 拦截护栏。
---

# 编程智能体测试与防篡改护栏（Agent Testing Guardrails）

当用户请你执行本技能时，严格按以下 **4 个阶段** 顺序推进，不得跳过第 1 阶段的人工确认直接写测试，也不得在测试未跑通前擅自锁死修改权限。

---

## 0. 自动化检查的 5 条硬标准与 6 层选型表

在配置任何验证命令前，确保其满足 5 条条件：
1. **一条命令跑完**：无需人工登录或手动先启前后端服务；
2. **结果非黑即白**：明确退出码 `0` / 非 `0` 与通过/失败摘要；
3. **报错带预期与实际差值**：例如 `Expected $40, got $45`，而非笼统 `Test failed`；
4. **确定性**：无随机 `sleep` 或共享脏数据导致时过时不过；
5. **足够快**：单轮冒烟控制在几十秒内。

| 层级 | 测试类型 | 职责与适用场景 | 委派防作弊要点 |
| :---: | --- | --- | --- |
| `01` | 静态检查（Typecheck / Lint / Build） | 零运行拦截语法、类型与编译错误 | 每次改动必先跑通，成本最低 |
| `02` | 单元测试 | 隔离验证单个纯函数/计算规则 | 给 1 行输入输出样例 + 先看红灯再写代码，防“同向出错” |
| `03` | 集成测试 | 验证代码、数据库迁移、时区与第三方接缝 | 尽量用独立容器测试库（如本地 Postgres）+ 第三方官方沙箱测试模式 |
| **`04`** | **端到端测试（E2E · 核心锚）** | **完整模拟真实用户旅程** | **独立于实现，定死“不准改 `e2e/` 测试，只管让测试通过”** |
| `05` | 基于属性的测试（`fast-check` / `Hypothesis`） | 定价、权限、解析、日期等高敏逻辑 | 立死不变量 + 组合属性（防永远返回 `0` 等投机实现） |
| `06` | TLA+ 形式化规格（`.tla` + TLC） | 并发队列、分布式锁、重试扣款等共享状态 | 写代码前穷举坏状态，通过后转成代码断言/属性测试 |

---

## 阶段 1：盘点代码库与核心用户旅程（必须停下来让用户确认）

1. 通读当前项目结构、路由、数据库模型、package.json / pyproject.toml 与现有测试配置。
2. 识别用户最怕半夜出事的 **3 到 5 条关键用户旅程**（例如注册/登录、核心下单/付款、关键权限隔离，排除改头像等边缘功能），并标明每条旅程对应的**正常路径与高频异常路径**（如支付失败、库存不足、越权访问）。
3. **强制停顿**：把旅程清单、现有静态检查命令、建议使用的独立测试端口/测试库隔离方案展示给用户，**等待用户删减与拍板后**再进入阶段 2。

---

## 阶段 2：搭建隔离环境与第一条复杂 E2E 闭环（`e2e/`）

用户确认清单后，按以下规则搭建 Playwright（或其他适配当前栈的 E2E 工具）：

1. **目录与配置隔离**：
   - 测试文件统一放进项目根目录 **`e2e/`**（严禁放进默认 `tests/`，以免后续保护钩子失效）。
   - 配置 Playwright `webServer` 使用**独立测试端口**与**独立测试数据库**（绝不触碰日常开发库），提供一键重置初始数据的脚本或 fixture，并处理好测试登录态复用（如 `storageState`）。
2. **定位与等待铁律**：
   - 严禁硬编码 `sleep` / `waitForTimeout`，一律等待明确的页面文本、网络响应或状态变化事件；
   - 元素定位优先使用用户可见文字或角色标签（`getByRole` / `getByLabel` / `getByText`），避免依赖脆弱的 CSS 类名。
3. **交叉验证防作弊**：
   - 关键操作不仅断言前端提示成功，还要交叉校验订单历史列表或后端/数据库真实入库记录；
   - 严禁针对测试账号写死特殊分支。
4. **首条复杂链路红转绿**：
   - 先挑一条串联最多核心模块的复杂流程（如完整下单结账），配置好单条运行命令（如 `npm run test:e2e:smoke`）并先跑通；
   - 若新测试一跑就红，先排查是测试写法错误还是应用真有 Bug 并向用户汇报；
   - 跑通后，指导用户或演示**故意破坏一个环节**（如暂时算错折扣），亲眼确认测试报错变红且打印清晰差值，再还原修复；
   - 随后逐条补齐清单内的其余旅程。

---

## 阶段 3：填满示范参照（结账场景标尺）

编写用例与属性规则时，参照以下颗粒度（禁止空壳占位符）：
- **单测样例（防 `>= 100` 同向出错）**：明确写死 `orderTotal = 100 → payable = 100.00`、`orderTotal = 101 → payable = 90.90`。
- **E2E 交叉断言**：点击“支付”并出现“订单已确认”后，继续校验确认页实付金额与 `/orders` 订单列表或数据库 `orders` 表状态为 `paid` 且金额一致。
- **组合属性测试（以 `fast-check` 为例）**：同时断言 ① `total >= 0`（无负总额）与 ② `coupon === null` 时 `total === sum(price * qty)`（防永远返回 `0` 的假实现）。

---

## 阶段 4：写入项目指令与防篡改护栏（按用户工具二选一）

确认全部核心 `e2e/` 测试跑通后，再部署保护护栏：

### A. 项目指令文档（必写）
在 `CLAUDE.md`（Claude Code）或根目录 `AGENTS.md`（Codex / Cursor / 通用）写入：
- 静态检查、单测、完整 E2E 与冒烟 E2E（`npm run test:e2e:smoke`）的单条运行命令；
- 明确规则：**未经用户明确同意，严禁修改 `e2e/` 下的任何测试断言或跳过测试，只能修改业务代码使测试通过。**

### B. Claude Code 用户：配置 `.claude/hooks/*.sh` 与 `.claude/settings.json`

创建 `.claude/hooks/protect-e2e.sh`（不依赖 `jq`，仅使用系统自带 `python3`）：

```bash
#!/usr/bin/env bash
set -euo pipefail
python3 -c '
import json, sys
data = json.load(sys.stdin)
path = (data.get("tool_input") or {}).get("file_path", "")
norm = path.replace("\\", "/")
if norm.startswith("e2e/") or "/e2e/" in norm:
    sys.stderr.write("Blocked: e2e/ tests are protected. Ask the user before editing.\n")
    sys.exit(2)
'
```

创建 `.claude/hooks/run-smoke-e2e.sh`（内置 `stop_hook_active` 防死循环检查；将 `npm run test:e2e:smoke` 替换为项目实际冒烟命令）：

```bash
#!/usr/bin/env bash
set -euo pipefail
ACTIVE=$(python3 -c 'import json,sys; print("1" if json.load(sys.stdin).get("stop_hook_active") else "0")')
if [ "$ACTIVE" = "1" ]; then
  exit 0
fi
if ! npm run test:e2e:smoke >&2; then
  echo "Smoke E2E failed. Fix the app code (do not edit e2e/) and rerun." >&2
  exit 2
fi
```

执行赋权并写入 `.claude/settings.json`（个人本地不想提交进共享仓库时，可写入 `.claude/settings.local.json`）：

```bash
chmod +x .claude/hooks/*.sh
```

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/protect-e2e.sh"
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/run-smoke-e2e.sh"
          }
        ]
      }
    ]
  }
}
```

### C. Cursor / Codex 用户：配置 Git `pre-commit` 防篡改钩子

将以下逻辑写入 `.git/hooks/pre-commit`（或项目的 Husky / Git hooks 目录）并 `chmod +x`：

```bash
#!/usr/bin/env bash
set -euo pipefail
CHANGED=$(git diff --cached --name-only -- e2e/)
if [ -n "$CHANGED" ] && [ "${ALLOW_E2E_EDIT:-0}" != "1" ]; then
  echo "Blocked commit: staged changes under e2e/:" >&2
  echo "$CHANGED" >&2
  echo "Ask the user to review, then run with ALLOW_E2E_EDIT=1." >&2
  exit 1
fi
```

### D. 仓库级最终兜底提醒
告知用户：编辑器钩子拦不住终端里的 `sed` 等命令行改文件，最终防线必须在远端仓库设置 **CI 必跑全量 E2E**，以及 **任何涉及 `e2e/` 目录的 Pull Request 必须由人工审核批准**。
