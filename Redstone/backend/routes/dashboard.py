from flask import Blueprint, jsonify
from ..services.dashboard_service import compute_metrics
from ..services.financial_service import financial_profile

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/api/healthz", methods=["GET"])
def healthz():
    return jsonify({"status": "ok"})


@dashboard_bp.route("/api/dashboard/metrics", methods=["GET"])
def get_dashboard_metrics():
    metrics = compute_metrics(financial_profile)
    return jsonify(metrics)


@dashboard_bp.route("/api/dashboard/cashflow", methods=["GET"])
def get_cashflow_trend():
    months = ["Jan 26", "Feb 26", "Mar 26", "Apr 26", "May 26", "Jun 26"]
    baseline_inflow = round(financial_profile["totalRevenue"] / 12)
    baseline_outflow = round(financial_profile["totalOperatingExpenses"] / 12)

    data = []
    for i, month in enumerate(months):
        variance = (i - 2) * 2000
        inflow = round(baseline_inflow + variance * 0.5)
        outflow = round(baseline_outflow + variance * 0.3)
        data.append({"month": month, "inflow": inflow, "outflow": outflow, "net": inflow - outflow})
    return jsonify(data)


@dashboard_bp.route("/api/dashboard/revenue-expenses", methods=["GET"])
def get_revenue_expenses():
    months = ["Jan 26", "Feb 26", "Mar 26", "Apr 26", "May 26", "Jun 26"]
    baseline_revenue = round(financial_profile["totalRevenue"] / 12)
    baseline_expenses = round(financial_profile["totalOperatingExpenses"] / 12)

    data = []
    for i, month in enumerate(months):
        variance = (i - 3) * 1500
        data.append({
            "month": month,
            "revenue": round(baseline_revenue + variance),
            "expenses": round(baseline_expenses + variance * 0.1),
        })
    return jsonify(data)


@dashboard_bp.route("/api/dashboard/runway-projection", methods=["GET"])
def get_runway_projection():
    months = [
        "Jul 26",
        "Aug 26",
        "Sep 26",
        "Oct 26",
        "Nov 26",
        "Dec 26",
        "Jan 27",
        "Feb 27",
        "Mar 27",
        "Apr 27",
        "May 27",
        "Jun 27",
    ]
    metrics = compute_metrics(financial_profile)
    current_cash = financial_profile["cashPosition"]
    monthly_burn = metrics["monthlyBurnRate"]

    data = []
    for month in months:
        current_cash = max(0, current_cash - monthly_burn)
        data.append({"month": month, "cashBalance": round(current_cash), "projected": True})
    return jsonify(data)


@dashboard_bp.route("/api/dashboard/summary", methods=["GET"])
def get_dashboard_summary():
    metrics = compute_metrics(financial_profile)

    alerts = []
    if metrics["safeRunwayMonths"] < 12:
        alerts.append({
            "id": 1,
            "severity": ("critical" if metrics["safeRunwayMonths"] < 6 else "warning"),
            "title": "Reduced Runway Warning",
            "description": f"Your capital runway has dropped to {metrics['safeRunwayMonths']} months, which is below our recommended 12-month safety range.",
        })
    if metrics["receivablesRisk"] > 0.15:
        alerts.append({
            "id": 2,
            "severity": "warning",
            "title": "Accounts Receivable Leakage",
            "description": "Receivables exceed 15% of total capital holdings. Net working capital is highly dependent on customer collections.",
        })
    if financial_profile["revenueConfidence"] < 80:
        alerts.append({
            "id": 3,
            "severity": "info",
            "title": "Revenue Volatility Identified",
            "description": f"Discounting expected contract revenues by {100 - financial_profile['revenueConfidence']}% due to soft purchase commitments.",
        })

    if not alerts:
        alerts.append({"id": 99, "severity": "info", "title": "Healthy Capital Thresholds", "description": "Excellent liquidity and current ratios. Capital reserves satisfy all short-term operational commitments."})

    insights = [
        {
            "id": 1,
            "category": "liquidity",
            "title": "Accelerate Customer Collections",
            "description": f"You have ${financial_profile['netReceivables']:,} tied up in receivables. Speeding up terms or offering early payment discounts can inject immediate cash.",
            "action": "Optimize Invoice Terms",
        },
        {
            "id": 2,
            "category": "runway",
            "title": "Review Discretionary Spend",
            "description": f"Your monthly operating costs stand at ${round(financial_profile['totalOperatingExpenses'] / 12):,}. Pausing the ${financial_profile['plannedExpenses']:,} in planned expenses increases runway.",
            "action": "Defer Planned Expenses",
        },
        {
            "id": 3,
            "category": "capital",
            "title": "Debt Leverages Analysis",
            "description": f"With long-term debt at ${financial_profile['longTermDebt']:,} and a low debt-to-asset profile, you maintain solid borrowing headroom if credit is needed.",
            "action": "Review Credit Facility",
        },
    ]

    return jsonify({"metrics": metrics, "alerts": alerts, "insights": insights})


@dashboard_bp.route("/api/risk/score", methods=["GET"])
def get_risk_score():
    """Get risk score breakdown"""
    metrics = compute_metrics(financial_profile)

    return jsonify(
        {
            "overall": metrics["riskScore"],
            "level": metrics["riskLevel"],
            "breakdown": [
                {
                    "factor": "Cash Burn Risk",
                    "score": round(100 - metrics["safeRunwayMonths"] * 5),
                    "weight": 35,
                },
                {
                    "factor": "Debt ratio Leverage",
                    "score": round(metrics["debtRatio"] * 100),
                    "weight": 25,
                },
                {
                    "factor": "Current Assets Coverage",
                    "score": (
                        round(max(0, 100 - metrics["currentRatio"] * 20))
                        if metrics["currentRatio"] > 0
                        else 100
                    ),
                    "weight": 20,
                },
                {
                    "factor": "Receivables Exposure",
                    "score": round(metrics["receivablesRisk"] * 100),
                    "weight": 20,
                },
            ],
            "trend": (
                "worsening"
                if metrics["safeRunwayMonths"] < 6
                else ("improving" if metrics["safeRunwayMonths"] >= 12 else "stable")
            ),
        }
    )
