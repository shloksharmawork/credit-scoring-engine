from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import List

app = FastAPI(title="Credit Scoring ML Service", version="2.0.0")


class ScoreRequest(BaseModel):
    total_credit_limit: float = Field(..., ge=0, description="Total credit limit across all accounts")
    total_balance: float = Field(..., ge=0, description="Total outstanding balance")
    on_time_payment_ratio: float = Field(..., ge=0, le=1, description="Ratio of on-time payments (0-1)")
    credit_age_months: int = Field(..., ge=0, description="Age of oldest credit account in months")
    num_accounts: int = Field(..., ge=0, description="Total number of credit accounts")
    num_recent_inquiries: int = Field(..., ge=0, description="Number of recent credit inquiries")
    num_delinquencies: int = Field(..., ge=0, description="Number of delinquent accounts")


class ScoreResponse(BaseModel):
    score: int = Field(..., ge=300, le=900, description="Credit score (300-900)")
    risk_band: str = Field(..., description="Risk category: LOW, MEDIUM, or HIGH")
    reason_codes: List[str] = Field(default_factory=list, description="List of penalty reason codes")


@app.get("/")
def health_check():
    """Health check endpoint"""
    return {"status": "ok", "service": "ml-scoring-service"}


@app.post("/predict_score", response_model=ScoreResponse)
def predict_score(request: ScoreRequest) -> ScoreResponse:
    """
    Calculate credit score using rule-based scoring engine.
    
    Starting score: 900
    Applies penalties based on:
    - Credit utilization
    - Payment history
    - Credit age
    - Delinquencies
    - Recent inquiries
    - Account diversity
    """
    score = 900
    reason_codes = []
    
    # Calculate credit utilization
    utilization = 0.0
    if request.total_credit_limit > 0:
        utilization = request.total_balance / request.total_credit_limit
    
    # Rule 1: Credit Utilization Penalties
    if utilization > 0.90:
        penalty = 140
        score -= penalty
        reason_codes.append("K1 - Extremely high credit utilization (>90%)")
    elif utilization > 0.75:
        penalty = 100
        score -= penalty
        reason_codes.append("K2 - Very high credit utilization (>75%)")
    elif utilization > 0.50:
        penalty = 60
        score -= penalty
        reason_codes.append("K3 - High credit utilization (>50%)")
    elif utilization > 0.30:
        penalty = 30
        score -= penalty
        reason_codes.append("K4 - Moderate credit utilization (>30%)")
    
    # Rule 2: Payment History Penalties
    if request.on_time_payment_ratio < 0.70:
        penalty = 200
        score -= penalty
        reason_codes.append("P3 - Poor payment history (<70% on-time)")
    elif request.on_time_payment_ratio < 0.85:
        penalty = 120
        score -= penalty
        reason_codes.append("P2 - Fair payment history (<85% on-time)")
    elif request.on_time_payment_ratio < 0.95:
        penalty = 50
        score -= penalty
        reason_codes.append("P1 - Good payment history (<95% on-time)")
    
    # Rule 3: Credit Age Penalties
    if request.credit_age_months < 12:
        penalty = 100
        score -= penalty
        reason_codes.append("A3 - Very limited credit history (<12 months)")
    elif request.credit_age_months < 36:
        penalty = 60
        score -= penalty
        reason_codes.append("A2 - Limited credit history (<36 months)")
    elif request.credit_age_months < 60:
        penalty = 30
        score -= penalty
        reason_codes.append("A1 - Moderate credit history (<60 months)")
    
    # Rule 4: Delinquency Penalties
    if request.num_delinquencies >= 3:
        penalty = 180
        score -= penalty
        reason_codes.append("D3 - Multiple delinquent accounts (≥3)")
    elif request.num_delinquencies == 2:
        penalty = 120
        score -= penalty
        reason_codes.append("D2 - Two delinquent accounts")
    elif request.num_delinquencies == 1:
        penalty = 70
        score -= penalty
        reason_codes.append("D1 - One delinquent account")
    
    # Rule 5: Recent Credit Inquiry Penalties
    if request.num_recent_inquiries >= 6:
        penalty = 80
        score -= penalty
        reason_codes.append("I3 - Excessive recent credit inquiries (≥6)")
    elif request.num_recent_inquiries >= 4:
        penalty = 50
        score -= penalty
        reason_codes.append("I2 - Many recent credit inquiries (≥4)")
    elif request.num_recent_inquiries >= 2:
        penalty = 25
        score -= penalty
        reason_codes.append("I1 - Several recent credit inquiries (≥2)")
    
    # Rule 6: Account Mix Penalties
    if request.num_accounts == 0:
        penalty = 150
        score -= penalty
        reason_codes.append("M4 - No credit accounts established")
    elif request.num_accounts == 1:
        penalty = 80
        score -= penalty
        reason_codes.append("M3 - Only one credit account")
    elif request.num_accounts == 2:
        penalty = 40
        score -= penalty
        reason_codes.append("M2 - Limited account diversity (2 accounts)")
    elif request.num_accounts > 15:
        penalty = 50
        score -= penalty
        reason_codes.append("M1 - Too many credit accounts (>15)")
    
    # Clamp score between 300 and 900
    score = max(300, min(900, score))
    
    # Determine risk band
    if score >= 750:
        risk_band = "LOW"
    elif score >= 650:
        risk_band = "MEDIUM"
    else:
        risk_band = "HIGH"
    
    return ScoreResponse(
        score=score,
        risk_band=risk_band,
        reason_codes=reason_codes
    )


@app.get("/health")
def health():
    """Alternative health check endpoint"""
    return {"status": "healthy", "service": "ml-scoring-service", "version": "2.0.0"}
