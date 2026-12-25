[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Task,

    [ValidateRange(1, 5)]
    [int]$MaxIterations = 1
)
$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $ProjectRoot

$claude = Get-Command claude -ErrorAction SilentlyContinue
if (-not $claude) {
    throw "Claude Code CLI was not found. Install it and reopen PowerShell."
}

Write-Host "Lampyr approval-first AI loop" -ForegroundColor Cyan
Write-Host "Task: $Task"
Write-Host "Maximum sessions: $MaxIterations"
Write-Host "This launcher never bypasses Claude permissions or auto-approves actions." -ForegroundColor Yellow

for ($i = 1; $i -le $MaxIterations; $i++) {
    Write-Host "`n=== Iteration $i of $MaxIterations ===" -ForegroundColor Cyan
    $prompt = @"
Work on this single bounded Lampyr task: $Task

Follow CLAUDE.md and docs/DEVELOPMENT_LOOP.md.
First inspect git status and relevant requirements. Present a concise plan and wait for my approval before implementation.
Do not run migrations, modify secrets, install major dependencies, deploy, or perform destructive actions without explicit approval.
After approved implementation, run relevant checks, review the diff, update docs/TASK_TRACKER.md with evidence, and stop.
Do not start another unrelated task.
"@
    & claude $prompt
    if ($LASTEXITCODE -ne 0) {
        Write-Warning "Claude session exited with code $LASTEXITCODE. Stopping the loop."
        break
    }
    if ($i -lt $MaxIterations) {
        $continue = Read-Host "Start another bounded Claude session for the same task? Type YES to continue"
        if ($continue -cne "YES") { break }
    }
}
Write-Host "`nAI loop finished. Review git diff and task tracker before proceeding." -ForegroundColor Green
