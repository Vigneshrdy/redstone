from flask import Blueprint, jsonify
from ..services.health_service import get_health_center

health_bp = Blueprint("health_center", __name__)


@health_bp.route("/api/health-center", methods=["GET"])
def get_health_center_route():
    return jsonify(get_health_center())
