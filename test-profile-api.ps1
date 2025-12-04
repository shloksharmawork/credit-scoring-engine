# Test Profile API Endpoints

Write-Host "`n=== Testing Profile API Endpoints ===`n" -ForegroundColor Cyan

# Get token
$token = Get-Content "$env:TEMP\token.txt"
$headers = @{
    Authorization = "Bearer $token"
}

# Test 1: GET /api/profile
Write-Host "Test 1: GET /api/profile" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri 'http://localhost:3001/api/profile' -Method GET -Headers $headers
    Write-Host "✓ Success" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 10
} catch {
    Write-Host "✗ Failed" -ForegroundColor Red
    $_.Exception.Message
}

Write-Host "`n---`n"

# Test 2: PUT /api/profile with valid data
Write-Host "Test 2: PUT /api/profile (Valid - High DTI)" -ForegroundColor Yellow
try {
    $body = @{
        age = 35
        monthlyIncome = 80000
        currentEMI = 50000
        employmentType = 'BUSINESS'
    }
    $response = Invoke-RestMethod -Uri 'http://localhost:3001/api/profile' -Method PUT -Headers $headers -Body ($body | ConvertTo-Json) -ContentType 'application/json'
    Write-Host "✓ Success" -ForegroundColor Green
    Write-Host "Score: $($response.score)" -ForegroundColor Cyan
    Write-Host "Risk Band: $($response.riskBand)" -ForegroundColor Cyan
    Write-Host "Reasons: $($response.reasons -join ', ')" -ForegroundColor Cyan
    $response | ConvertTo-Json -Depth 10
} catch {
    Write-Host "✗ Failed" -ForegroundColor Red
    $_.Exception.Message
}

Write-Host "`n---`n"

# Test 3: PUT /api/profile with invalid age
Write-Host "Test 3: PUT /api/profile (Invalid - Age < 18)" -ForegroundColor Yellow
try {
    $body = @{
        age = 16
    }
    $response = Invoke-RestMethod -Uri 'http://localhost:3001/api/profile' -Method PUT -Headers $headers -Body ($body | ConvertTo-Json) -ContentType 'application/json'
    Write-Host "✗ Should have failed but didn't" -ForegroundColor Red
} catch {
    Write-Host "✓ Correctly rejected" -ForegroundColor Green
    if ($_.ErrorDetails.Message) {
        $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "Error message: $($errorResponse.message)" -ForegroundColor Cyan
    } else {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Cyan
    }
}


Write-Host "`n---`n"

# Test 4: PUT /api/profile with low DTI (should get bonus)
Write-Host "Test 4: PUT /api/profile (Low DTI - Should get bonus)" -ForegroundColor Yellow
try {
    $body = @{
        age = 30
        monthlyIncome = 100000
        currentEMI = 10000
        employmentType = 'SALARIED'
    }
    $response = Invoke-RestMethod -Uri 'http://localhost:3001/api/profile' -Method PUT -Headers $headers -Body ($body | ConvertTo-Json) -ContentType 'application/json'
    Write-Host "✓ Success" -ForegroundColor Green
    Write-Host "Score: $($response.score)" -ForegroundColor Cyan
    Write-Host "Risk Band: $($response.riskBand)" -ForegroundColor Cyan
    Write-Host "Reasons: $($response.reasons -join ', ')" -ForegroundColor Cyan
    $response | ConvertTo-Json -Depth 10
} catch {
    Write-Host "✗ Failed" -ForegroundColor Red
    $_.Exception.Message
}

Write-Host "`n=== All Tests Complete ===`n" -ForegroundColor Cyan
