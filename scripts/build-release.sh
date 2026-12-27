#!/usr/bin/env bash
# Build standalone single-file binaries (no Node.js required) into dist/.
# Requires Bun (https://bun.sh). Usage: bash scripts/build-release.sh [target...]
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION=$(node -p "require('./package.json').version")
node scripts/embed-assets.js
trap 'rm -f src/embedded-assets.js' EXIT

TARGETS=("$@")
if [ ${#TARGETS[@]} -eq 0 ]; then
  TARGETS=(bun-linux-x64 bun-linux-arm64 bun-darwin-x64 bun-darwin-arm64 bun-windows-x64)
fi

mkdir -p dist
for target in "${TARGETS[@]}"; do
  name="flashdock-${target#bun-}"
  [ "$target" = "bun-windows-x64" ] && name="${name}.exe"
  echo "==> building $name (v$VERSION)"
  bun build --compile --target="$target" bin/flashdock.js --outfile "dist/$name" --define "process.env.FLASHDOCK_BUILD=1" >/dev/null
done

if command -v sha256sum >/dev/null 2>&1; then
  (cd dist && sha256sum flashdock-* > SHA256SUMS.txt)
else
  (cd dist && shasum -a 256 flashdock-* > SHA256SUMS.txt)
fi
ls -lh dist
