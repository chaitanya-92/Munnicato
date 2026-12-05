#!/usr/bin/env bash
# Local, ad-hoc signed installer; no paid Apple developer account required.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [[ "$(uname -s)" != Darwin ]]; then echo "Build this installer on macOS." >&2; exit 1; fi
case "$(uname -m)" in arm64) target=aarch64-apple-darwin;; x86_64) target=x86_64-apple-darwin;; *) echo "Unsupported architecture" >&2; exit 1;; esac
for command in node pnpm cargo rustup xcode-select; do command -v "$command" >/dev/null || { echo "Missing $command" >&2; exit 1; }; done
xcode-select -p >/dev/null
rustup target add "$target"
pnpm install --frozen-lockfile
pnpm run vocabulary:compile
pnpm run catalog:compile
pnpm exec tsc -p apps/desktop/tsconfig.json
node --test tests/offline-*.test.js
# Use the standard target directory even if a different one is configured globally.
export CARGO_TARGET_DIR="$PWD/apps/desktop/src-tauri/target"
cd apps/desktop
APPLE_SIGNING_IDENTITY=- pnpm dlx @tauri-apps/cli@2 build --target "$target" --bundles app,dmg
bundle="$CARGO_TARGET_DIR/$target/release/bundle"
app="$(find "$bundle/macos" -maxdepth 1 -name '*.app' -print -quit)"
test -n "$app"
codesign --verify --deep --strict "$app"
dmg="$(find "$bundle/dmg" -maxdepth 1 -name '*.dmg' -print -quit)"
test -n "$dmg"
hdiutil verify "$dmg"
shasum -a 256 "$dmg" > "$dmg.sha256"
printf '\nInstaller: %s\n' "$dmg"
open "$bundle/dmg"
