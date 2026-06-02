from .dashboard_service import compute_metrics
from .financial_service import financial_profile

def get_health_center():
    metrics = compute_metrics(financial_profile)

    strengths = []
    risks = []
    recommendations = []

    if metrics["currentRatio"] >= 2.5:
        strengths.append(
            "High liquidity buffer: Current Ratio shows robust capacity to cover short-term operational liabilities."
        )
    else:
        risks.append(
            "Narrow Working Capital ratio: Current liabilities are closely equal to short-term assets."
        )

    if metrics["debtRatio"] <= 0.35:
        strengths.append(
            "Healthy balance leverage: Total assets are funded primarily from solvent capital holdings."
        )
    else:
        risks.append(
            "Debt burden: Assets are heavily funded by external liabilities, leaving less financial flexibility."
        )

    if metrics["safeRunwayMonths"] >= 12:
        strengths.append(
            f"Excellent runaway duration: Capital reserves furnish {metrics['safeRunwayMonths']} months of operational safety."
        )
    else:
        risks.append(
            f"Reduced runway position: At {metrics['safeRunwayMonths']} months, the business is exposed to revenue compression shock."
        )
        recommendations.append(
            "Initiate fixed expenditure review to increase capital Runway to at least 12 months."
        )

    if not strengths:
        strengths.append("Balanced asset holdings that provide stable core operations.")
    if not risks:
        risks.append("Review continuous investment periods to keep burn rates stable.")
    recommendations.append(
        "Accelerate collections on net receivables using early termination discounts."
    )
    recommendations.append(
        "Lock in revolving standby line while credit rating metrics present strong profiles."
    )

    return {
        "executiveSummary": {
            "classification": (
                "Optimal Capitalization" if metrics["safeRunwayMonths"] >= 12 else "Cautionary Allocation"
            ),
            "classificationLevel": (
                "low"
                if metrics["safeRunwayMonths"] >= 12
                else ("moderate" if metrics["safeRunwayMonths"] >= 6 else "high")
            ),
            "strengths": strengths,
            "risks": risks,
            "recommendations": recommendations,
        },
        "financialHealthScore": metrics["financialHealthScore"],
        "fsi": metrics["fsi"],
        "liquidityScore": metrics["liquidityScore"],
        "metrics": {
            "currentRatio": metrics["currentRatio"],
            "debtRatio": metrics["debtRatio"],
            "profitMargin": metrics["profitMargin"],
            "receivablesRisk": metrics["receivablesRisk"],
            "workingCapital": financial_profile["currentAssets"] - financial_profile["currentLiabilities"],
            "totalAssets": financial_profile["totalAssets"],
            "totalLiabilities": financial_profile["totalLiabilities"],
            "currentAssets": financial_profile["currentAssets"],
            "currentLiabilities": financial_profile["currentLiabilities"],
            "longTermDebt": financial_profile["longTermDebt"],
            "netReceivables": financial_profile["netReceivables"],
            "totalRevenue": financial_profile["totalRevenue"],
            "netIncome": financial_profile["netIncome"],
            "operatingIncome": financial_profile["totalRevenue"] - financial_profile["totalOperatingExpenses"],
            "safeRunwayMonths": metrics["safeRunwayMonths"],
            "cashPosition": financial_profile["cashPosition"],
            "changeInCash": financial_profile["changeInCash"],
        },
    }
