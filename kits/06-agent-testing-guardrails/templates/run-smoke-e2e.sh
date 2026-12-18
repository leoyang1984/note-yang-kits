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
