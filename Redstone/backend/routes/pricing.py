from flask import Blueprint, jsonify
from ..services.financial_service import pricing_plans

pricing_bp = Blueprint("pricing", __name__)


@pricing_bp.route("/api/pricing/plans", methods=["GET"])
def get_pricing_plans():
    return jsonify(pricing_plans)
