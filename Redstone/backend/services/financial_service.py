from datetime import datetime

# In-memory financial data moved from monolithic app
financial_profile = {
    "id": 1,
    "totalRevenue": 120000,
    "totalOperatingExpenses": 180000,
    "netIncome": -68000,
    "cashPosition": 850000,
    "changeInCash": -15000,
    "netReceivables": 85000,
    "totalAssets": 1100000,
    "totalLiabilities": 380000,
    "currentAssets": 950000,
    "currentLiabilities": 250000,
    "longTermDebt": 130000,
    "revenueConfidence": 75,
    "plannedExpenses": 45000,
    "updatedAt": datetime.now().isoformat(),
}

scenarios = [
    {
        "id": 1,
        "name": "Engineering Hire",
        "type": "hiring",
        "monthlyImpact": 18000,
        "description": "Add a senior engineer to the team",
        "createdAt": datetime.now().isoformat(),
    },
    {
        "id": 2,
        "name": "Marketing Push",
        "type": "marketing",
        "monthlyImpact": 12000,
        "description": "Accelerate paid acquisition spend",
        "createdAt": datetime.now().isoformat(),
    },
]

next_scenario_id = 3

pricing_plans = [
    {
        "id": "basic",
        "name": "Growth",
        "price": 150,
        "billingPeriod": "monthly",
        "priceLabel": "$150/mo",
        "features": [
            "Real-time cash flow analysis",
            "Basic runway projections",
            "Liquidity risk alerts",
            "Manual data entry",
        ],
        "highlighted": False,
        "cta": "Start Free Trial",
    },
    {
        "id": "pro",
        "name": "AI Scale",
        "price": 390,
        "billingPeriod": "monthly",
        "priceLabel": "$390/mo",
        "features": [
            "Everything in Growth",
            "Full AI decision simulations",
            "Priority action plans",
            "ERP integration (QuickBooks / Xero)",
            "Custom scenario models",
        ],
        "highlighted": True,
        "cta": "Go Unlimited",
    },
    {
        "id": "enterprise",
        "name": "Custom Enterprise",
        "price": 1200,
        "billingPeriod": "custom",
        "priceLabel": "Custom Pricing",
        "features": [
            "Dedicated fractional CFO support",
            "Multi-entity consolidation",
            "Advanced stress testing model",
            "Unlimited workspace seats",
            "Priority SLA-backed support",
        ],
        "highlighted": False,
        "cta": "Contact CFO Services",
    },
]


def update_financial_profile(data: dict):
    global financial_profile
    financial_profile.update(data)
    financial_profile["updatedAt"] = datetime.now().isoformat()
    return financial_profile


def add_scenario(data: dict):
    global next_scenario_id
    new_scenario = {
        "id": next_scenario_id,
        "name": data.get("name", "Custom Scenario"),
        "type": data.get("type", "hiring"),
        "monthlyImpact": int(data.get("monthlyImpact", 0)),
        "description": data.get("description", ""),
        "createdAt": datetime.now().isoformat(),
    }
    next_scenario_id += 1
    scenarios.append(new_scenario)
    return new_scenario


def get_scenario_by_id(scenario_id: int):
    return next((s for s in scenarios if s["id"] == scenario_id), None)


def delete_scenario(scenario_id: int):
    global scenarios
    scenarios = [s for s in scenarios if s["id"] != scenario_id]
    return True
