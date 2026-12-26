#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
[[ "$PORT" =~ ^[0-9]+$ ]] || { echo "PORT must be numeric: $PORT" >&2; exit 1; }

# Install dependencies only for projects that declare them. This static game has none.
if [[ -f package.json ]]; then
  if [[ -f package-lock.json ]]; then
    /usr/bin/time -p npm ci --no-audit --no-fund
  else
    /usr/bin/time -p npm install --no-audit --no-fund
  fi
fi

# Build the deployable static site without writing generated files outside the project.
/usr/bin/time -p rm -rf "$PROJECT_DIR/dist"
/usr/bin/time -p mkdir -p "$PROJECT_DIR/dist"
if [[ -d "$PROJECT_DIR/public" ]]; then
  /usr/bin/time -p cp -a "$PROJECT_DIR/public/." "$PROJECT_DIR/dist/"
elif [[ -f "$PROJECT_DIR/index.html" ]]; then
  /usr/bin/time -p cp -a "$PROJECT_DIR/index.html" "$PROJECT_DIR/dist/"
else
  echo "No static app source found (expected public/index.html or index.html)." >&2
  exit 1
fi
[[ -s "$PROJECT_DIR/dist/index.html" ]] || { echo "Build did not produce dist/index.html." >&2; exit 1; }

# The controller reads this worker metadata to publish the built static directory.
METADATA_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
/usr/bin/time -p mkdir -p "$METADATA_DIR"
/usr/bin/time -p node -e 'const fs=require("node:fs"); const path=require("node:path"); fs.writeFileSync(process.argv[1], JSON.stringify({project:process.argv[2],directory:process.argv[3]}));' \
  "$METADATA_DIR/deployment-output.json" "$PROJECT_DIR" "$PROJECT_DIR/dist"

# Keep the static server in the foreground so the controller can supervise it.
exec /usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$PROJECT_DIR/dist"
