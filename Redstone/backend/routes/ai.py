from flask import Blueprint, jsonify, request
from pathlib import Path
import pandas as pd
import joblib

from ..financial_engine import cash_health_score, stress_probability, risk_level
from ..services.financial_service import financial_profile

ai_bp = Blueprint("ai", __name__)

_model_path = Path(__file__).resolve().parent.parent / "runway_model_xgb.pkl"
_model = None


def _get_model():
    global _model
    if _model is None:
        _model = joblib.load(str(_model_path))
    return _model


def _build_features(data: dict) -> pd.DataFrame:
    cash = data["cash"]
    total_revenue = data["totalRevenue"]
    total_opex = data["totalOperatingExpenses"]
    operating_income = data["operatingIncome"]
    net_income = data["netIncome"]
    total_assets = data["totalAssets"]
    total_liabilities = data["totalLiabilities"]
    current_assets = data["currentAssets"]
    current_liabilities = data["currentLiabilities"]
    change_in_cash = data["changeInCash"]
    long_term_debt = data["longTermDebt"]
    net_receivables = data["netReceivables"]

    liquidity_ratio = current_assets / current_liabilities if current_liabilities else 0
    debt_ratio = total_liabilities / total_assets if total_assets else 0
    profit_margin = net_income / total_revenue if total_revenue else 0

    return pd.DataFrame([{
        "cash": cash,
        "totalOperatingExpenses": total_opex,
        "totalRevenue": total_revenue,
        "operatingIncome": operating_income,
        "netIncome_x": net_income,
        "totalAssets": total_assets,
        "totalLiab": total_liabilities,
        "totalCurrentAssets": current_assets,
        "totalCurrentLiabilities": current_liabilities,
        "changeInCash": change_in_cash,
        "longTermDebt": long_term_debt,
        "netReceivables": net_receivables,
        "liquidity_ratio": liquidity_ratio,
        "debt_ratio": debt_ratio,
        "profit_margin": profit_margin,
    }])


def _identify_risk_factors(data: dict) -> list:
    risks = []
    if data["totalOperatingExpenses"] > data["totalRevenue"]:
        risks.append("Operating expenses exceed revenue")
    if data["currentAssets"] < data["currentLiabilities"]:
        risks.append("Current liabilities exceed current assets")
    if data["netIncome"] < 0:
        risks.append("Company is currently loss making")
    if data["longTermDebt"] > 0.5 * data["totalAssets"]:
        risks.append("High long-term debt exposure")
    if data["changeInCash"] < 0:
        risks.append("Negative cash flow trend")
    return risks or ["No major financial risks detected"]


@ai_bp.route("/api/ai/analyze", methods=["GET"])
def analyze():
    profile = financial_profile
    data = {
        "cash": profile.get("cashPosition", 0),
        "totalRevenue": profile.get("totalRevenue", 0),
        "totalOperatingExpenses": profile.get("totalOperatingExpenses", 0),
        "operatingIncome": profile.get("totalRevenue", 0) - profile.get("totalOperatingExpenses", 0),
        "netIncome": profile.get("netIncome", 0),
        "totalAssets": profile.get("totalAssets", 0),
        "totalLiabilities": profile.get("totalLiabilities", 0),
        "currentAssets": profile.get("currentAssets", 0),
        "currentLiabilities": profile.get("currentLiabilities", 0),
        "changeInCash": profile.get("changeInCash", 0),
        "longTermDebt": profile.get("longTermDebt", 0),
        "netReceivables": profile.get("netReceivables", 0),
    }

    if data["currentLiabilities"] == 0 or data["totalAssets"] == 0 or data["totalRevenue"] == 0:
        return jsonify({"error": "Insufficient data for analysis"}), 400

    model = _get_model()
    sample = _build_features(data)
    runway = float(model.predict(sample)[0])

    return jsonify({
        "financial_summary": {
            "runway_months": round(runway, 2),
            "cash_health_score": cash_health_score(runway),
            "stress_probability": stress_probability(runway),
            "risk_level": risk_level(runway),
        },
        "financial_ratios": {
            "liquidity_ratio": round(data["currentAssets"] / data["currentLiabilities"], 2),
            "debt_ratio": round(data["totalLiabilities"] / data["totalAssets"], 2),
            "profit_margin": round(data["netIncome"] / data["totalRevenue"], 2),
        },
        "top_risk_factors": _identify_risk_factors(data),
    })
