#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HEX_DIR="${HOME}/.config/hex"

if [[ ! -f "${HEX_DIR}/hex.config.ts" ]]; then
  echo "未找到 ${HEX_DIR}/hex.config.ts" >&2
  exit 1
fi

cp "${HEX_DIR}/hex.config.ts" "${REPO_DIR}/hex.config.ts"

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
        "default_mode": default_mode,
    },
}
with open(sys.argv[1], "w", encoding="utf-8") as f:
    json.dump(snapshot, f, ensure_ascii=False, indent=2)
    f.write("\n")
PY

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
        for item in items
        if item.get("word")
    ],
}
with open(sys.argv[2], "w", encoding="utf-8") as f:
    json.dump(hexwords, f, ensure_ascii=False, indent=2)
    f.write("\n")
PY

python3 - <<'PY' "${REPO_DIR}"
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

echo "[PASS] 已从本机回传最新配置与双格式词表，密钥防泄漏扫描通过。"
