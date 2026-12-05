#!/usr/bin/env bash
set -euo pipefail
if [[ "$(uname -s)" != Darwin ]]; then echo "Run on macOS"; exit 1; fi
app="${1:?Pass the path to Munnicato Offline.app}"
[[ -d "$app" ]] || { echo "App bundle not found"; exit 1; }
exe="$app/Contents/MacOS/$(/usr/libexec/PlistBuddy -c 'Print CFBundleExecutable' "$app/Contents/Info.plist")"
[[ -x "$exe" ]] || { echo "Executable not found"; exit 1; }
if pgrep -x "$(basename "$exe")" >/dev/null; then echo "Quit Munnicato before benchmarking"; exit 1; fi
echo "Bundle size (KiB): $(du -sk "$app" | awk '{print $1}')"
echo "Architecture: $(uname -m)"
echo "Open app; leave the daily workspace idle during the measurement."
"$exe" >/tmp/munnicato-benchmark-$$.log 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true' EXIT
sleep 15
echo "Elapsed sample | PID CPU% RSS(KiB) — main app process only; WebKit helpers excluded"
for i in 1 2 3 4 5; do ps -p "$pid" -o pid=,%cpu=,rss=; sleep 3; done
echo "Benchmark complete; native readiness and WebKit navigation are separately measured by the UI harness."
