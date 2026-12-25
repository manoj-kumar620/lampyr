[CmdletBinding()]
param()
$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $ProjectRoot

$required = @(
  "CLAUDE.md",
  ".claude/settings.json",
  ".claude/agents/architect.md",
  ".claude/agents/frontend-developer.md",
  ".claude/agents/backend-developer.md",
  ".claude/agents/database-engineer.md",
  ".claude/agents/qa-engineer.md",
  ".claude/agents/code-reviewer.md",
  ".claude/skills/plan-feature/SKILL.md",
  ".claude/skills/implement-feature/SKILL.md",
  ".claude/skills/run-quality-checks/SKILL.md",
  ".claude/skills/fix-errors/SKILL.md",
  ".claude/skills/review-code/SKILL.md",
  ".claude/skills/complete-feature/SKILL.md",
  "docs/REQUIREMENTS.md",
  "docs/ARCHITECTURE.md",
  "docs/DATABASE.md",
  "docs/API_DESIGN.md",
  "docs/TASK_TRACKER.md"
)
$missing = @($required | Where-Object { -not (Test-Path $_) })
if ($missing.Count -gt 0) {
    Write-Host "Missing required files:" -ForegroundColor Red
    $missing | ForEach-Object { Write-Host " - $_" }
    exit 1
}

try {
    $settings = Get-Content ".claude/settings.json" -Raw | ConvertFrom-Json
    if (-not $settings.permissions) { throw "permissions object missing" }
    if ($settings.permissions.defaultMode -ne "default") { throw "defaultMode should be default (approval-first)" }
} catch {
    Write-Error "Invalid .claude/settings.json: $_"
    exit 1
}

$claude = Get-Command claude -ErrorAction SilentlyContinue
if ($claude) {
    Write-Host "Claude CLI: found ($($claude.Source))" -ForegroundColor Green
    & claude --version
} else {
    Write-Warning "Claude CLI not found on PATH. Install Claude Code before starting a session."
}

Write-Host "Harness validation passed." -ForegroundColor Green
