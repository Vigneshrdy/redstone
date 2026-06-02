from flask import Blueprint, jsonify
from ..services.recommendation_service import get_recommendations

recommendations_bp = Blueprint("recommendations", __name__)


@recommendations_bp.route("/api/recommendations", methods=["GET"])
def get_recommendations_route():
    return jsonify(get_recommendations())
