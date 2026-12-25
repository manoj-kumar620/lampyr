$ErrorActionPreference = "Stop"
$envFile = Join-Path $PSScriptRoot "..\.env.local"

if (-not (Test-Path $envFile)) { throw ".env.local not found. Create it with DATABASE_URL first." }
if (Select-String -Path $envFile -Pattern "^BETTER_AUTH_SECRET=" -Quiet) {
    Write-Host "BETTER_AUTH_SECRET is already set; nothing changed."
    exit 0
}

$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$secret = [Convert]::ToBase64String($bytes)
Add-Content $envFile "`r`nBETTER_AUTH_SECRET=$secret`r`nBETTER_AUTH_URL=http://localhost:3000" -Encoding ascii
Write-Host "Auth secret added to .env.local."
