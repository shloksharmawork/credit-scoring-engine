# Credit Scoring Engine

A production-grade credit scoring system powered by Machine Learning, featuring a secure backend and a premium financial dashboard.

## 🚀 Features

### Core Functionality
- **ML-Powered Scoring**: Real-time credit score prediction using a Python-based ML service.
- **Financial Metrics**: Calculates credit utilization, payment history, and credit age.
- **Risk Analysis**: Categorizes users into Low, Medium, or High risk bands with explainable reason codes.

### Security & Compliance
- **PII Encryption**: AES-256 encryption for sensitive user data (Name, Email) at rest.
- **Rate Limiting**: Protection against abuse (60 requests/minute).
- **Audit Logging**: Immutable logs for all score access events.
- **Secure Auth**: JWT-based authentication with Refresh Token rotation.

### User Experience
- **Premium Dashboard**: American Express-style UI with circular score gauge.
- **Interactive Charts**: Historical score trends visualization.
- **Responsive Design**: Optimized for desktop and mobile.

## Architecture

```mermaid
graph TD
    Client["Frontend - Next.js"] -->|HTTPS| LB["Load Balancer"]
    LB --> API["Backend API - Express"]
    
    subgraph "Secure Zone"
        API -->|Read/Write| DB[("PostgreSQL")]
        API -->|Predict| ML["ML Service - FastAPI"]
    end
    
    API -->|Log| Audit["Audit Logs"]
    
    style Client fill:#016FD0,stroke:#fff,color:#fff
    style API fill:#022945,stroke:#fff,color:#fff
    style ML fill:#00C2FF,stroke:#fff,color:#000
```

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, Recharts, Lucide Icons
- **Backend**: Node.js, Express, TypeScript, Prisma ORM
- **Database**: PostgreSQL
- **Machine Learning**: Python, FastAPI, Scikit-Learn
- **DevOps**: Docker, Docker Compose

## 📦 Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/credit-scoring-engine.git
   ```

2. **Start Services**
   ```bash
   docker-compose up -d --build
   ```

3. **Access Application**
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:3001`
   - API Docs: `http://localhost:3001/api/docs`

## 🔒 Security

- **Encryption**: All PII is encrypted using AES-256-CBC.
- **Tokens**: Access tokens expire in 15m, Refresh tokens in 7d with rotation.
- **Headers**: Helmet.js enabled for secure HTTP headers.

## 📄 API Documentation

Swagger UI is available at `/api/docs` when running locally.
