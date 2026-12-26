#!/usr/bin/env bash
set -euo pipefail

: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL to capture.}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to the evidence output directory.}"
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
CAPTURE_RUNTIME="$RUNTIME_DIR/scripts/default-capture.mjs"
if [[ ! -f "$CAPTURE_RUNTIME" ]]; then
  echo "Capture runtime not found: $CAPTURE_RUNTIME" >&2
  exit 1
fi
/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
# Strict mode turns page errors and failed same-origin requests into rendering defects.
CAPTURE_STRICT=1 CAPTURE_START_SELECTOR="${CAPTURE_START_SELECTOR:-#start}" /usr/bin/time -p node "$CAPTURE_RUNTIME"
