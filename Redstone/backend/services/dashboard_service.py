import math

def compute_metrics(profile, scenario_impact=0):
    cash_position = profile.get("cashPosition", 0)
    total_revenue = profile.get("totalRevenue", 0)
    total_operating_expenses = profile.get("totalOperatingExpenses", 0)
    net_income = profile.get("netIncome", 0)
    current_assets = profile.get("currentAssets", 0)
    current_liabilities = profile.get("currentLiabilities", 0)
    total_assets = profile.get("totalAssets", 0)
    total_liabilities = profile.get("totalLiabilities", 0)
    net_receivables = profile.get("netReceivables", 0)
    revenue_confidence = profile.get("revenueConfidence", 0)
    planned_expenses = profile.get("plannedExpenses", 0)

    adjusted_revenue = total_revenue * (revenue_confidence / 100)
    net_burn = max(
        0,
        total_operating_expenses + planned_expenses + scenario_impact - adjusted_revenue,
    )
    safe_runway_months = cash_position / net_burn if net_burn > 0 else 99

    current_ratio = (
        current_assets / current_liabilities if current_liabilities > 0 else 0
    )
    debt_ratio = total_assets / total_liabilities if total_assets > 0 else 0
    profit_margin = net_income / total_revenue if total_revenue > 0 else 0
    receivables_risk = net_receivables / cash_position if cash_position > 0 else 0

    liquidity_component = (
        min(100, (current_ratio / 3) * 100) if current_liabilities > 0 else 50
    )
    profit_component = (
        min(100, profit_margin * 500)
        if total_revenue > 0 and profit_margin > 0
        else (max(0, 50 + profit_margin * 200) if total_revenue > 0 else 50)
    )
    debt_component = (
        max(0, (1 - debt_ratio) * 100) if total_assets > 0 else 50
    )
    asset_component = (
        min(100, (current_assets / total_assets) * 100) if total_assets > 0 else 50
    )
    receivables_component = (
        max(0, 100 - receivables_risk * 200) if cash_position > 0 else 80
    )
    runway_component = min(100, (safe_runway_months / 18) * 100)

    financial_health_score = round(
        liquidity_component * 0.25
        + profit_component * 0.20
        + debt_component * 0.20
        + asset_component * 0.15
        + receivables_component * 0.10
        + runway_component * 0.10
    )
    fsi = round(
        liquidity_component * 0.30
        + profit_component * 0.25
        + debt_component * 0.25
        + asset_component * 0.10
        + receivables_component * 0.05
        + runway_component * 0.05
    )
    liquidity_score = round(min(100, liquidity_component))

    if safe_runway_months >= 18:
        risk_score_value = 15
    elif safe_runway_months >= 12:
        risk_score_value = 30
    elif safe_runway_months >= 6:
        risk_score_value = 55
    elif safe_runway_months >= 3:
        risk_score_value = 75
    else:
        risk_score_value = 92

    if risk_score_value < 30:
        risk_level = "low"
    elif risk_score_value < 55:
        risk_level = "medium"
    elif risk_score_value < 75:
        risk_level = "high"
    else:
        risk_level = "critical"

    return {
        "cashPosition": cash_position,
        "cashPositionChange": (
            round(((profile.get("changeInCash", 0) / cash_position) * 100) * 10) / 10
            if profile.get("changeInCash") and cash_position > 0
            else -1.8
        ),
        "monthlyBurnRate": round(net_burn),
        "burnRateChange": 2.4,
        "adjustedRevenue": round(adjusted_revenue),
        "revenueChange": 5.6,
        "safeRunwayMonths": round(safe_runway_months * 10) / 10,
        "runwayChange": -0.5,
        "riskScore": risk_score_value,
        "riskLevel": risk_level,
        "financialHealthScore": financial_health_score,
        "liquidityScore": liquidity_score,
        "fsi": fsi,
        "currentRatio": round(current_ratio * 100) / 100,
        "debtRatio": round(debt_ratio * 100) / 100,
        "profitMargin": round(profit_margin * 100) / 100,
        "receivablesRisk": round(receivables_risk * 100) / 100,
        "revenueGrowth": 0.12,
    }
