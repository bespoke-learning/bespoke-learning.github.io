# sync.ps1 — build the Caselet Bank and publish to bespokelearning.github.io
# Usage:  powershell -ExecutionPolicy Bypass -File sync.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "Building site from Obsidian source..." -ForegroundColor Cyan
node build.mjs
if ($LASTEXITCODE -ne 0) { throw "build failed - nothing was published" }

$changes = git status --porcelain
if (-not $changes) {
  Write-Host "Nothing to publish - source unchanged." -ForegroundColor Yellow
  exit 0
}

git add -A
$stamp = Get-Date -Format "yyyy-MM-dd HH:mm"
git commit -m "Rebuild site ($stamp)"
if ($LASTEXITCODE -ne 0) { throw "git commit failed" }
git push
if ($LASTEXITCODE -ne 0) { throw "git push failed" }

Write-Host "Published. Live in about a minute: https://bespoke-learning.github.io/" -ForegroundColor Green
