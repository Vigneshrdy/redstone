from .dashboard_service import compute_metrics
from .financial_service import financial_profile

def simulate_scenario(scenario):
    baseline = compute_metrics(financial_profile)
    with_scenario = compute_metrics(financial_profile, scenario["monthlyImpact"])

    runway_impact_months = round((with_scenario["safeRunwayMonths"] - baseline["safeRunwayMonths"]) * 10) / 10

    if runway_impact_months < -3:
        risk_impact = "critical"
    elif runway_impact_months < 0:
        risk_impact = "negative"
    elif runway_impact_months > 0:
        risk_impact = "positive"
    else:
        risk_impact = "neutral"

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
    temp_cash = financial_profile["cashPosition"]
    monthly_burn = with_scenario["monthlyBurnRate"]

    projection_data = []
    for month in months:
        temp_cash = max(0, temp_cash - monthly_burn)
        projection_data.append({
            "month": month,
            "cashBalance": round(temp_cash),
            "projected": True,
        })

    return {
        "baseline": baseline,
        "withScenario": with_scenario,
        "runwayImpactMonths": runway_impact_months,
        "riskImpact": risk_impact,
        "healthScoreImpact": (with_scenario["financialHealthScore"] - baseline["financialHealthScore"]),
        "fsiImpact": with_scenario["fsi"] - baseline["fsi"],
        "liquidityImpact": with_scenario["liquidityScore"] - baseline["liquidityScore"],
        "projectionData": projection_data,
    }
