from .dashboard_service import compute_metrics
from .financial_service import financial_profile

def get_recommendations():
    metrics = compute_metrics(financial_profile)

    priority_alerts = []
    if metrics["safeRunwayMonths"] < 9:
        priority_alerts.append({
            "id": 1,
            "severity": "critical",
            "title": "Extremely Tight Operations Window",
            "description": f"With only {metrics['safeRunwayMonths']} months of cash window, any minor drop in monthly sales creates an critical liquidity hazard.",
        })
    elif metrics["safeRunwayMonths"] < 12:
        priority_alerts.append({
            "id": 1,
            "severity": "warning",
            "title": "Narrow Runway Threshold",
            "description": f"Current operations safe window at {metrics['safeRunwayMonths']} months. Action is recommended to stretch the buffer state.",
        })

    if metrics["debtRatio"] > 0.4:
        priority_alerts.append({
            "id": 2,
            "severity": "warning",
            "title": "Leverage Exposure Warning",
            "description": f"Debt-to-Asset ratio at {round(metrics['debtRatio'] * 100)}%. Highly leveraged balances constrain flexible financing terms.",
        })

    if not priority_alerts:
        priority_alerts.append({
            "id": 99,
            "severity": "info",
            "title": "Stable Cash Sufficiency",
            "description": f"Runway stands comfortably at {metrics['safeRunwayMonths']} months, meeting standard advisory targets.",
        })

    actions = [
        {
            "id": 1,
            "priority": ("high" if metrics["safeRunwayMonths"] < 12 else "medium"),
            "title": "Invoice Financing Model",
            "description": "Factor outstanding invoices to bridge short-term deficits. Safe way to receive customer receivables early.",
            "category": "working_capital",
            "estimatedImpact": "Injects up to $50K next month",
        },
        {
            "id": 2,
            "priority": "high",
            "title": "Accelerate Major Enterprise Pipeline",
            "description": "Improve customer down-payments requirements for enterprise orders, shifting expected cash flows earlier.",
            "category": "sales",
            "estimatedImpact": "Shortens receipt cycles by 20 days",
        },
        {
            "id": 3,
            "priority": "medium",
            "title": "Operational Cost Reduction Audit",
            "description": "Negotiate vendor contracts and cloud subscriptions to reduce baseline fixed operational expenditures.",
            "category": "operations",
            "estimatedImpact": "Reduces monthly burn by $8K to $12K",
        },
        {
            "id": 4,
            "priority": "low",
            "title": "Establish Backup Credit Window",
            "description": "Apply for a revolving credit limit while the balance sheet exhibits standard solvent ratios.",
            "category": "financing",
            "estimatedImpact": "Locks in clean $100K standby facility",
        },
    ]

    return {
        "priorityAlerts": priority_alerts,
        "actions": actions,
        "liquidityHealthScore": metrics["liquidityScore"],
        "financialHealthScore": metrics["financialHealthScore"],
        "fsi": metrics["fsi"],
        "stabilitySummary": (
            "Strong runway position. Credit ratios and cash flows demonstrate operational security."
            if metrics["safeRunwayMonths"] >= 12
            else "Narrow run rate window. Direct action is advised to manage collection periods and reduce burn risk."
        ),
    }
