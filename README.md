# RedStone — AI-Powered Financial Intelligence Platform

RedStone gives startup founders and CFOs a real-time view of burn rate, runway, and liquidity risk — powered by an XGBoost model trained on financial data.

## Structure

```
redstone/
├── Redstone/               # Main application (React frontend + Flask backend)
│   ├── src/                # React/TypeScript frontend
│   ├── backend/            # Flask API server
│   └── app.py              # Entry point
└── redstone-finances-backend/  # Standalone FastAPI ML service (reference)
    ├── app.py              # FastAPI app (standalone)
    └── runway_model_xgb.pkl    # XGBoost model (original)
```

## Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+

### Install & Start

```bash
cd Redstone

# Install Python deps
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install flask flask-cors xgboost joblib pandas scikit-learn

# Install Node deps
npm install

# Build frontend + start server
npm run dev        # builds frontend then starts Flask on :3000
```

Or separately:

```bash
npm run build:frontend   # Vite build → dist/
python app.py            # Flask serves dist/ + /api/* on port 3000
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Flask server port |
| `SECRET_KEY` | dev default | Flask session secret — **change in production** |

## Login

Default admin credentials:
- **Email:** `admin@admin.com`
- **Password:** `12345678`

New users can sign up at `/signup`.

## Features

- **Dashboard** — cash position, runway, health scores, AI insights, alerts
- **Financial Input** — enter/update financial data (revenue, expenses, assets, liabilities)
- **Health Center** — full financial health analysis + XGBoost AI runway prediction
- **Simulation** — model scenarios (hiring, marketing, investment) and see runway impact
- **Intelligence** — prioritized action recommendations based on financial profile

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/healthz` | Health check |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/signup` | Sign up |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Current user |
| GET | `/api/dashboard/metrics` | KPI metrics |
| GET | `/api/dashboard/cashflow` | Cash flow trend |
| GET | `/api/dashboard/revenue-expenses` | Revenue vs expenses |
| GET | `/api/dashboard/runway-projection` | 12-month runway |
| GET | `/api/dashboard/summary` | Summary + insights + alerts |
| GET | `/api/financial-profile` | Current financial profile |
| POST | `/api/financial-profile` | Update financial profile |
| GET | `/api/scenarios` | List scenarios |
| POST | `/api/scenarios` | Create scenario |
| GET | `/api/scenarios/:id/simulate` | Simulate scenario |
| GET | `/api/health-center` | Full health analysis |
| GET | `/api/recommendations` | Action recommendations |
| GET | `/api/risk/score` | Risk score breakdown |
| GET | `/api/ai/analyze` | XGBoost model prediction |
| GET | `/api/pricing/plans` | Pricing plans |

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Vite, TanStack Query, Wouter, Recharts
- **Backend:** Flask 3, Flask-CORS, session-based auth
- **AI Model:** XGBoost (runway months prediction), scikit-learn, pandas
