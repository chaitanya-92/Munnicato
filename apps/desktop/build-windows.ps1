param([switch]$SkipChecks)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
function Run-Checked([scriptblock]$Command) {
    & $Command
    if ($LASTEXITCODE -ne 0) { throw "Native command failed: $LASTEXITCODE" }
}
if ($env:OS -ne 'Windows_NT') { throw 'Build this installer on Windows with MSVC tools.' }
$target = 'x86_64-pc-windows-msvc'
$env:CARGO_TARGET_DIR = Join-Path (Get-Location) 'apps\desktop\src-tauri\target'
Run-Checked { rustup target add $target }
Run-Checked { pnpm install --frozen-lockfile }
Run-Checked { pnpm run vocabulary:compile }
Run-Checked { pnpm run catalog:compile }
if (-not $SkipChecks) {
    Run-Checked { pnpm exec tsc -p apps/desktop/tsconfig.json }
    $tests = @(Get-ChildItem tests/offline-*.test.js | ForEach-Object FullName)
    Run-Checked { node --test @tests }
}
Push-Location apps/desktop
try { Run-Checked { pnpm dlx @tauri-apps/cli@2 build --target $target --bundles nsis } } finally { Pop-Location }
$folder = Join-Path $env:CARGO_TARGET_DIR "$target\release\bundle\nsis"
$installer = Get-ChildItem $folder -Filter '*_0.2.0_*setup.exe' | Select-Object -First 1
if (-not $installer) { throw "No expected Windows installer in $folder" }
if ($installer.Length -lt 1MB) { throw 'Unexpectedly small installer' }
$hash = (Get-FileHash $installer.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
Set-Content -Encoding ascii -Path ($installer.FullName + '.sha256') -Value "$hash  $($installer.Name)"
Write-Host "Installer: $($installer.FullName)"
if (-not $env:CI) { Invoke-Item $folder }
