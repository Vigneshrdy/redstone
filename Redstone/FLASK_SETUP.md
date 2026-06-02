# Flask Backend Setup

## Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

## Development

1. Build frontend first:
```bash
npm run build:frontend
```

2. Run Flask development server:
```bash
python app.py
```

The server will run on `http://localhost:3000`

## Production

```bash
python app.py
```

## API Endpoints

All endpoints are identical to the Express.js version and mapped as follows:

### Health
- `GET /api/healthz` - Health check

### Dashboard
- `GET /api/dashboard/metrics` - Primary KPIs
- `GET /api/dashboard/cashflow` - 6-month cashflow
- `GET /api/dashboard/revenue-expenses` - Revenue vs expenses
- `GET /api/dashboard/runway-projection` - 12-month projection
- `GET /api/dashboard/summary` - Dashboard summary with alerts

### Financial Profile
- `GET /api/financial-profile` - Get profile
- `POST /api/financial-profile` - Update profile

### Scenarios
- `GET /api/scenarios` - List scenarios
- `POST /api/scenarios` - Create scenario
- `GET /api/scenarios/:id` - Get scenario
- `DELETE /api/scenarios/:id` - Delete scenario
- `GET /api/scenarios/:id/simulate` - Simulate scenario

### Intelligence
- `GET /api/recommendations` - Get recommendations
- `GET /api/risk/score` - Get risk score
- `GET /api/health-center` - Get health analysis

### Pricing
- `GET /api/pricing/plans` - Get pricing plans

## Notes

- In-memory database (all data resets on server restart)
- CORS enabled for frontend development
- Frontend served from `/dist` folder (built via Vite)
- No external database required for this phase
