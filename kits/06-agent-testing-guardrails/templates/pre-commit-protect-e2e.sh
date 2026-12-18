#!/usr/bin/env bash
set -euo pipefail
CHANGED=$(git diff --cached --name-only -- e2e/)
if [ -n "$CHANGED" ] && [ "${ALLOW_E2E_EDIT:-0}" != "1" ]; then
  echo "Blocked commit: staged changes under e2e/:" >&2
  echo "$CHANGED" >&2
  echo "Ask the user to review, then run with ALLOW_E2E_EDIT=1." >&2
  exit 1
fi
