from flask import Blueprint, jsonify, request, session

auth_bp = Blueprint("auth", __name__)

# In-memory user store. Seeded with hardcoded admin.
_users = {
    "admin@admin.com": {"email": "admin@admin.com", "password": "12345678", "name": "Admin"}
}


@auth_bp.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = _users.get(email)
    if not user or user["password"] != password:
        return jsonify({"error": "Invalid email or password"}), 401

    session["user_email"] = user["email"]
    session["user_name"] = user["name"]
    return jsonify({"email": user["email"], "name": user["name"]})


@auth_bp.route("/api/auth/signup", methods=["POST"])
def signup():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    name = (data.get("name") or "").strip()

    if not email or not password or not name:
        return jsonify({"error": "Name, email, and password are required"}), 400

    if email in _users:
        return jsonify({"error": "Email already registered"}), 409

    _users[email] = {"email": email, "password": password, "name": name}
    session["user_email"] = email
    session["user_name"] = name
    return jsonify({"email": email, "name": name}), 201


@auth_bp.route("/api/auth/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"ok": True})


@auth_bp.route("/api/auth/me", methods=["GET"])
def me():
    email = session.get("user_email")
    if not email:
        return jsonify({"error": "Not authenticated"}), 401
    return jsonify({"email": email, "name": session.get("user_name", "")})
