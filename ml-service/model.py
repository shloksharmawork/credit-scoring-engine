import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
import pickle
import os

class CreditScoringModel:
    def __init__(self):
        self.model = LogisticRegression()
        self.scaler = StandardScaler()
        self.is_trained = False
        self._train_dummy_model()

    def _train_dummy_model(self):
        # Create dummy data for demonstration
        # Features: [total_balance, utilization, transaction_count, account_age_days]
        # Target: 0 (Low Risk), 1 (High Risk) - Note: Score is inverse of risk
        
        X = np.array([
            [1000, 0.1, 50, 365],   # Good
            [5000, 0.8, 100, 180],  # Risky
            [200, 0.05, 10, 30],    # New/Good
            [10000, 0.95, 200, 700], # Very Risky
            [0, 0.0, 0, 0],         # New
            [2000, 0.3, 30, 200]    # Average
        ])
        
        y = np.array([0, 1, 0, 1, 1, 0]) # 0 = Good, 1 = Bad

        self.scaler.fit(X)
        X_scaled = self.scaler.transform(X)
        self.model.fit(X_scaled, y)
        self.is_trained = True

    def predict(self, features: dict):
        if not self.is_trained:
            self._train_dummy_model()

        # Extract features in correct order
        feature_vector = np.array([[
            features.get('total_balance', 0),
            features.get('utilization', 0),
            features.get('transaction_count', 0),
            features.get('account_age_days', 0)
        ]])

        X_scaled = self.scaler.transform(feature_vector)
        
        # Probability of being "Bad" (Risk)
        risk_prob = self.model.predict_proba(X_scaled)[0][1]
        
        # Convert risk probability to Credit Score (300-900)
        # Higher risk = Lower score
        # 0% risk -> 900
        # 100% risk -> 300
        score = 900 - (risk_prob * 600)
        
        return int(score)
