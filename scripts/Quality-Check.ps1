[CmdletBinding()]
param(
    [switch]$SkipBuild
)
$ErrorActionPreference = "Continue"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $ProjectRoot

if (-not (Test-Path "package.json")) {
    Write-Warning "package.json not found. Harness-only scaffold detected; application quality checks are not configured yet."
    exit 0
}

$pkg = Get-Content "package.json" -Raw | ConvertFrom-Json
$scripts = $pkg.scripts
$checks = @(
    @{ Name = "lint"; Script = "lint" },
    @{ Name = "typecheck"; Script = "typecheck" },
    @{ Name = "test"; Script = "test" }
)
if (-not $SkipBuild) { $checks += @{ Name = "build"; Script = "build" } }

$failed = @()
foreach ($check in $checks) {
    if ($scripts.PSObject.Properties.Name -contains $check.Script) {
        Write-Host "`n>>> npm run $($check.Script)" -ForegroundColor Cyan
        npm run $($check.Script)
        if ($LASTEXITCODE -ne 0) { $failed += $check.Name }
    } else {
        Write-Warning "Script '$($check.Script)' is not configured; status: NOT CONFIGURED."
    }
}
if ($failed.Count -gt 0) {
    Write-Host "`nFailed checks: $($failed -join ', ')" -ForegroundColor Red
    exit 1
}
Write-Host "`nConfigured quality checks completed." -ForegroundColor Green
