#!/usr/bin/env bash
# Personal macOS installer. No Finder AppleScript or paid Apple account needed.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [[ "$(uname -s)" != Darwin ]]; then echo "Build this installer on macOS." >&2; exit 1; fi
case "$(uname -m)" in
 arm64) target=aarch64-apple-darwin; arch=aarch64;;
 x86_64) target=x86_64-apple-darwin; arch=x64;;
 *) echo "Unsupported architecture" >&2; exit 1;;
esac
mode="${1:-}"
if [[ $# -gt 1 || ( -n "$mode" && "$mode" != "--package-only" ) ]]; then
 echo "Usage: bash apps/desktop/build-mac.sh [--package-only]" >&2; exit 2
fi
export CARGO_TARGET_DIR="$PWD/apps/desktop/src-tauri/target"
bundle="$CARGO_TARGET_DIR/$target/release/bundle"
app="$bundle/macos/Munnicato Offline.app"
if [[ "$mode" != "--package-only" ]]; then
 for command in node pnpm cargo rustup xcode-select; do command -v "$command" >/dev/null || { echo "Missing $command" >&2; exit 1; }; done
 xcode-select -p >/dev/null
 rustup target add "$target"
 pnpm install --frozen-lockfile
 pnpm run vocabulary:compile
 pnpm run catalog:compile
 pnpm exec tsc -p apps/desktop/tsconfig.json
 node --test tests/offline-*.test.js
 # Tauri bundles and signs the app only; hdiutil handles the installer below.
 (cd apps/desktop && APPLE_SIGNING_IDENTITY=- pnpm dlx @tauri-apps/cli@2 build --target "$target" --bundles app)
fi
if [[ ! -d "$app" ]]; then echo "No built application at $app. Run without --package-only first." >&2; exit 1; fi
codesign --verify --deep --strict "$app"
# Refuse to distribute a bundle that cannot request capture permissions.
plist="$app/Contents/Info.plist"
/usr/libexec/PlistBuddy -c 'Print :NSCameraUsageDescription' "$plist"
/usr/libexec/PlistBuddy -c 'Print :NSMicrophoneUsageDescription' "$plist"
entitlements="$(mktemp)"
trap 'rm -f -- "$entitlements"' EXIT
codesign -d --entitlements :- "$app" > "$entitlements"
[[ "$(/usr/libexec/PlistBuddy -c 'Print :com.apple.security.device.camera' "$entitlements")" == true ]]
[[ "$(/usr/libexec/PlistBuddy -c 'Print :com.apple.security.device.audio-input' "$entitlements")" == true ]]
rm -f -- "$entitlements"
trap - EXIT
version="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$app/Contents/Info.plist")"
[[ "$version" =~ ^[0-9A-Za-z][0-9A-Za-z.+_-]*$ ]] || { echo "Invalid bundle version" >&2; exit 1; }
mkdir -p "$bundle/dmg"
dmg="$bundle/dmg/Munnicato Offline_${version}_${arch}.dmg"
temp="$(mktemp -d "$bundle/dmg/.package.XXXXXXXX")"
trap 'rm -rf -- "$temp"' EXIT
mkdir "$temp/staging"
ditto "$app" "$temp/staging/Munnicato Offline.app"
codesign --verify --deep --strict "$temp/staging/Munnicato Offline.app"
ln -s /Applications "$temp/staging/Applications"
# No mount/layout automation: create a read-only compressed disk image directly.
hdiutil create -volname "Munnicato Offline" -srcfolder "$temp/staging" -fs HFS+ -format UDZO "$temp/installer.dmg"
hdiutil verify "$temp/installer.dmg"
# Verify first, then replace the destination; never publish a partial image.
mv -f "$temp/installer.dmg" "$dmg"
(cd "$bundle/dmg" && shasum -a 256 "$(basename "$dmg")" > "$(basename "$dmg").sha256")
printf '\nInstaller: %s\n' "$dmg"
if [[ -z "${CI:-}" ]]; then open "$bundle/dmg"; fi
