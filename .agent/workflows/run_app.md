---
description: How to run the Credit Scoring Engine application
---

# Running the Application

You can run the application using Docker (recommended) or locally.

## Option 1: Docker (Recommended)

This will start the Database, Backend, Frontend, and ML Service automatically.

1. Ensure Docker Desktop is running.
2. Run the following command in the root directory:
   ```powershell
   docker-compose up --build
   ```
3. Access the application:
   - **Frontend**: [http://localhost:3000](http://localhost:3000)
   - **Backend API**: [http://localhost:3001](http://localhost:3001)
   - **ML Service**: [http://localhost:8000](http://localhost:8000)

## Option 2: Local Development

### Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- PostgreSQL (running locally on port 5432)

### 1. Database Setup
Ensure you have a Postgres database named `credit_scoring` running.
Update `backend/.env` with your local database credentials if they differ from default.

### 2. Backend
```powershell
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

### 3. ML Service
```powershell
cd ml-service
# Create virtual env (optional but recommended)
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 4. Frontend
```powershell
cd frontend
npm install
npm run dev
```
