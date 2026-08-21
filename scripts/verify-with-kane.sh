#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ARTIFACT_DIR="$ROOT_DIR/artifacts/kane"
FLOW_FILE="$ROOT_DIR/verification/primary-flow_test.md"
mkdir -p "$ARTIFACT_DIR"

if ! command -v kane-cli >/dev/null 2>&1; then
  echo "kane-cli is required. Install with: npm install -g @testmuai/kane-cli" >&2
  exit 2
fi

RUN_ID="$(date -u +%Y%m%dT%H%M%SZ)"
RESULT_FILE="$ARTIFACT_DIR/$RUN_ID.ndjson"
FEEDBACK_FILE="$ARTIFACT_DIR/agent-feedback.md"

kane-cli testmd run "$FLOW_FILE" --agent | tee "$RESULT_FILE"
node "$ROOT_DIR/scripts/write-agent-feedback.mjs" "$RESULT_FILE" "$FEEDBACK_FILE"
echo "Kane evidence: $RESULT_FILE"
echo "Agent feedback: $FEEDBACK_FILE"
