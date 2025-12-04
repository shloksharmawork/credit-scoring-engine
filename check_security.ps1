# Credit Scoring Engine - Security Verification Script
# Run this before pushing to GitHub

Write-Host "🔐 Security Check for GitHub Push" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan

$errors = 0

# Check 1: .env files are ignored
Write-Host "`n✅ Check 1: Verifying .env files are ignored..."
$envFiles = git ls-files | Select-String "\.env$"
if ($envFiles) {
    Write-Host "❌ ERROR: .env files are tracked!" -ForegroundColor Red
    $envFiles
    $errors++
} else {
    Write-Host "✅ PASS: No .env files tracked" -ForegroundColor Green
}

# Check 2: .env.example files exist
Write-Host "`n✅ Check 2: Verifying .env.example files exist..."
$exampleFiles = @(
    "backend/.env.example",
    "frontend/.env.example",
    "ml-service/.env.example"
)

foreach ($file in $exampleFiles) {
    if (Test-Path $file) {
        Write-Host "✅ Found: $file" -ForegroundColor Green
    } else {
        Write-Host "❌ Missing: $file" -ForegroundColor Red
        $errors++
    }
}

# Check 3: No real secrets in .env.example
Write-Host "`n✅ Check 3: Checking for real secrets in .env.example..."
$dangerousPatterns = @(
    "A8sdf09asd8fna9d8fh9",  # Real JWT secret
    "12345678901234567890123456789012"  # Real encryption key
)

$backendExample = Get-Content "backend/.env.example" -Raw
$hasSecrets = $false
foreach ($pattern in $dangerousPatterns) {
    if ($backendExample -match $pattern) {
        Write-Host "⚠️ WARNING: Found potential real secret in backend/.env.example" -ForegroundColor Yellow
        $hasSecrets = $true
    }
}

if (-not $hasSecrets) {
    Write-Host "✅ PASS: No real secrets found" -ForegroundColor Green
}

# Check 4: node_modules not tracked
Write-Host "`n✅ Check 4: Verifying node_modules is ignored..."
$nodeModules = git ls-files | Select-String "node_modules"
if ($nodeModules) {
    Write-Host "❌ ERROR: node_modules is being tracked!" -ForegroundColor Red
    $errors++
} else {
    Write-Host "✅ PASS: node_modules ignored" -ForegroundColor Green
}

# Check 5: dist folders not tracked
Write-Host "`n✅ Check 5: Verifying dist/ folders are ignored..."
$distFolders = git ls-files | Select-String "dist/"
if ($distFolders) {
    Write-Host "⚠️ WARNING: dist folders found in tracking" -ForegroundColor Yellow
} else {
    Write-Host "✅ PASS: dist folders ignored" -ForegroundColor Green
}

# Summary
Write-Host "`n=================================" -ForegroundColor Cyan
if ($errors -eq 0) {
    Write-Host "🎉 ALL CHECKS PASSED - SAFE TO PUSH!" -ForegroundColor Green
    Write-Host "`nNext steps:"
    Write-Host "1. git commit -m 'Initial commit: Production-ready Credit Scoring Engine'"
    Write-Host "2. Create repo on GitHub"
    Write-Host "3. git remote add origin https://github.com/YOUR_USERNAME/credit-scoring-engine.git"
    Write-Host "4. git branch -M main"
    Write-Host "5. git push -u origin main"
} else {
    Write-Host "❌ $errors ERRORS FOUND - FIX BEFORE PUSHING!" -ForegroundColor Red
    Write-Host "`nRun: git rm --cached <file> to untrack sensitive files"
}
