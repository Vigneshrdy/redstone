from flask import Blueprint, jsonify, request
from ..services.financial_service import financial_profile, update_financial_profile

financial_bp = Blueprint("financial", __name__)


@financial_bp.route("/api/financial-profile", methods=["GET"])
def get_financial_profile():
    return jsonify(financial_profile)


@financial_bp.route("/api/financial-profile", methods=["POST"])
def update_profile():
    data = request.get_json()
    updated = update_financial_profile(data)
    return jsonify(updated)
