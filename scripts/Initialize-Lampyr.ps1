[CmdletBinding()]
param(
    [switch]$SkipGitInit
)
$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $ProjectRoot

Write-Host "Initializing Lampyr Claude Code harness..." -ForegroundColor Cyan

$required = @("CLAUDE.md", ".claude/settings.json", "docs/REQUIREMENTS.md", "docs/TASK_TRACKER.md")
foreach ($item in $required) {
    if (-not (Test-Path (Join-Path $ProjectRoot $item))) {
        throw "Required harness file missing: $item"
    }
}

if (-not (Test-Path ".env.local") -and (Test-Path ".env.example")) {
    Write-Host "No .env.local found. Copy .env.example to .env.local only when ready to configure local credentials." -ForegroundColor Yellow
}

if (-not $SkipGitInit -and -not (Test-Path ".git")) {
    $git = Get-Command git -ErrorAction SilentlyContinue
    if ($git) {
        git init
        if ($LASTEXITCODE -ne 0) { throw "git init failed." }
    } else {
        Write-Warning "Git not found; skipping repository initialization."
    }
}

Write-Host "Harness files found. Run .\scripts\Validate-Harness.ps1 next." -ForegroundColor Green
