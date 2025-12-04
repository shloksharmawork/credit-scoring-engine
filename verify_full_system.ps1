# Full System Verification Script

$ErrorActionPreference = "Stop"
$baseUrl = "http://localhost:3001/api"
$partnerUrl = "http://localhost:3001/api/partner"
$email = "audit_user_$(Get-Random)@example.com"
$password = "Test@1234"
$partnerApiKey = "test-api-key"

Write-Host "🚀 Starting Full System Verification..." -ForegroundColor Cyan
Write-Host "User Email: $email" -ForegroundColor Gray

# 1. Register User
Write-Host "`n1. Registering User..." -ForegroundColor Yellow
try {
    $regBody = @{ email = $email; password = $password; name = "Audit User" } | ConvertTo-Json
    $regRes = Invoke-WebRequest -Uri "$baseUrl/auth/register" -Method POST -Body $regBody -ContentType "application/json"
    $token = ($regRes.Content | ConvertFrom-Json).token
    Write-Host "✅ User Registered. Token acquired." -ForegroundColor Green
} catch {
    Write-Error "Failed to register"
    exit 1
}

$headers = @{ Authorization = "Bearer $token" }

# 2. Update Profile (Trigger Score)
Write-Host "`n2. Updating Profile (Triggering Score)..." -ForegroundColor Yellow
try {
    $profileBody = @{
        fullName = "Audit User"
        age = 35
        employmentType = "SALARIED"
        monthlyIncome = 10000
        currentEMI = 2000
        city = "New York"
    } | ConvertTo-Json
    $profRes = Invoke-WebRequest -Uri "$baseUrl/profile" -Method PUT -Headers $headers -Body $profileBody -ContentType "application/json"
    $profData = $profRes.Content | ConvertFrom-Json
    
    if ($profData.score -gt 0) {
        Write-Host "✅ Profile Updated. Score: $($profData.score) ($($profData.riskBand))" -ForegroundColor Green
    } else {
        Write-Error "Score not returned in profile update response."
    }
} catch {
    Write-Error "Failed to update profile"
    exit 1
}

# 3. Add Accounts
Write-Host "`n3. Adding Accounts..." -ForegroundColor Yellow
try {
    # Checking Account
    $acc1Body = @{ type = "CHECKING" } | ConvertTo-Json
    Invoke-WebRequest -Uri "$baseUrl/accounts" -Method POST -Headers $headers -Body $acc1Body -ContentType "application/json" | Out-Null
    
    # Credit Card
    $acc2Body = @{ type = "CREDIT_CARD"; creditLimit = 50000 } | ConvertTo-Json
    Invoke-WebRequest -Uri "$baseUrl/accounts" -Method POST -Headers $headers -Body $acc2Body -ContentType "application/json" | Out-Null
    
    $accRes = Invoke-WebRequest -Uri "$baseUrl/accounts" -Method GET -Headers $headers
    $accounts = $accRes.Content | ConvertFrom-Json
    Write-Host "✅ Accounts Created: $($accounts.Count)" -ForegroundColor Green
} catch {
    Write-Error "Failed to add accounts"
    exit 1
}

# 4. Add Transactions
Write-Host "`n4. Adding Transactions..." -ForegroundColor Yellow
try {
    # Find Checking Account
    $checkingAcc = $accounts | Where-Object { $_.type -eq "CHECKING" } | Select-Object -First 1
    if (-not $checkingAcc) { throw "No CHECKING account found" }
    $accId = $checkingAcc.id

    # Credit (Income/Deposit) - Do this FIRST to ensure funds
    $tx2Body = @{ accountId = $accId; amount = 5000; category = "Salary"; merchant = "Employer"; type = "CREDIT" } | ConvertTo-Json
    Invoke-WebRequest -Uri "$baseUrl/transactions" -Method POST -Headers $headers -Body $tx2Body -ContentType "application/json" | Out-Null
    
    # Debit (Spend)
    $tx1Body = @{ accountId = $accId; amount = 100; category = "Food"; merchant = "Grocery Store"; type = "DEBIT" } | ConvertTo-Json
    Invoke-WebRequest -Uri "$baseUrl/transactions" -Method POST -Headers $headers -Body $tx1Body -ContentType "application/json" | Out-Null
    
    $txRes = Invoke-WebRequest -Uri "$baseUrl/transactions?accountId=$accId" -Method GET -Headers $headers
    $txs = $txRes.Content | ConvertFrom-Json
    Write-Host "✅ Transactions Added: $($txs.Count)" -ForegroundColor Green
} catch {
    Write-Error "Failed to add transactions"
    exit 1
}

# 5. Bank Simulation (Connect & Refresh)
Write-Host "`n5. Testing Bank Simulation..." -ForegroundColor Yellow
try {
    # Connect
    $connRes = Invoke-WebRequest -Uri "$baseUrl/bank/connect" -Method POST -Headers $headers
    $connAccounts = $connRes.Content | ConvertFrom-Json
    Write-Host "✅ Bank Connected. New Accounts: $($connAccounts.accounts.Count)" -ForegroundColor Green
    
    # Refresh
    $refreshRes = Invoke-WebRequest -Uri "$baseUrl/bank/refresh" -Method POST -Headers $headers
    $newTxs = $refreshRes.Content | ConvertFrom-Json
    Write-Host "✅ Transactions Refreshed. New Transactions: $($newTxs.newTransactions.Count)" -ForegroundColor Green
} catch {
    Write-Error "Failed to simulate bank"
    exit 1
}

# 6. Check Score History
Write-Host "`n6. Checking Score History..." -ForegroundColor Yellow
try {
    $histRes = Invoke-WebRequest -Uri "$baseUrl/score/history" -Method GET -Headers $headers
    $history = $histRes.Content | ConvertFrom-Json
    Write-Host "✅ Score History Retrieved. Snapshots: $($history.Count)" -ForegroundColor Green
} catch {
    Write-Error "Failed to get score history"
    exit 1
}

# 7. Partner API Test
Write-Host "`n7. Testing Partner API..." -ForegroundColor Yellow
try {
    $partnerBody = @{ apiKey = $partnerApiKey; email = $email } | ConvertTo-Json
    $partnerRes = Invoke-WebRequest -Uri "$partnerUrl/score" -Method POST -Body $partnerBody -ContentType "application/json"
    $partnerData = $partnerRes.Content | ConvertFrom-Json
    Write-Host "✅ Partner API Success. Score: $($partnerData.score), DTI: $($partnerData.dti)%, Risk: $($partnerData.employmentRisk)" -ForegroundColor Green
} catch {
    Write-Warning "Partner API returned error (this is optional): $($_.Exception.Message)"
}

Write-Host "`n🎉 Full System Verification Completed Successfully!" -ForegroundColor Cyan
