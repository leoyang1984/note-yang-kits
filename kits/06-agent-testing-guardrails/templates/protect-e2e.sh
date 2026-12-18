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
