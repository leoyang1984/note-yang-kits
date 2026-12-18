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
    subprocess.run(
        ["hex", "settings", "set", "dictation_processing.default_mode", json.dumps(dm, ensure_ascii=False)],
        check=False,
    )
PY
fi

hex commands check
echo "[PASS] 已同步到本地并校验通过。如 hex.config.ts 有变动，请回 Hex「输出」面板重新点允许访问 api.deepseek.com。"
