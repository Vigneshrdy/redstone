from flask import Blueprint, jsonify, request
from ..services.financial_service import scenarios, get_scenario_by_id, add_scenario, delete_scenario
from ..services.simulation_service import simulate_scenario

scenarios_bp = Blueprint("scenarios", __name__)


@scenarios_bp.route("/api/scenarios", methods=["GET"])
def list_scenarios():
    return jsonify(scenarios)


@scenarios_bp.route("/api/scenarios", methods=["POST"])
def create_scenario():
    data = request.get_json()
    new = add_scenario(data)
    return jsonify(new), 201


@scenarios_bp.route("/api/scenarios/<int:scenario_id>", methods=["GET"])
def get_scenario(scenario_id):
    scenario = get_scenario_by_id(scenario_id)
    if not scenario:
        return jsonify({"error": "Scenario not found"}), 404
    return jsonify(scenario)


@scenarios_bp.route("/api/scenarios/<int:scenario_id>", methods=["DELETE"])
def delete_scenario_route(scenario_id):
    delete_scenario(scenario_id)
    return jsonify({"success": True})


@scenarios_bp.route("/api/scenarios/<int:scenario_id>/simulate", methods=["GET"])
def simulate_scenario_route(scenario_id):
    scenario = get_scenario_by_id(scenario_id)
    if not scenario:
        return jsonify({"error": "Scenario not found"}), 404

    sim = simulate_scenario(scenario)
    result = {
        "scenario": scenario,
        **sim,
    }
    return jsonify(result)
