# CREtailing design variant: v5-luxe  ->  http://localhost:5506  (live-reload)
Set-Location -Path $PSScriptRoot
Write-Host "Serving v5-luxe on http://localhost:5506 ..." -ForegroundColor Cyan
npx --yes live-server --port=5506 --entry-file=index.html $PSScriptRoot
