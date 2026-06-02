from flask import Flask, send_file, request, jsonify
from flask_cors import CORS
from pathlib import Path
import os
import re
import traceback

print('LOADING backend.app from', __file__, flush=True)


def create_app():
    from .config import CORS_ORIGINS, SECRET_KEY, PORT, DEBUG

    project_root = Path(__file__).resolve().parent.parent
    dist_path = project_root / 'dist'
    error_log_path = project_root / 'backend' / 'error.log'

    def append_log(message: str):
        error_log_path.parent.mkdir(parents=True, exist_ok=True)
        with open(error_log_path, 'a', encoding='utf-8') as f:
            f.write(message)

    def _origin_allowed(origin: str) -> bool:
        for pattern in CORS_ORIGINS:
            if pattern.startswith("r\"") or pattern.startswith("http"):
                p = pattern[2:-1] if pattern.startswith("r\"") else re.escape(pattern)
            else:
                p = pattern
            try:
                if re.fullmatch(p, origin):
                    return True
            except re.error:
                if origin == pattern:
                    return True
        return False

    # Build plain + regex origin list for Flask-CORS
    _plain_origins = [o for o in CORS_ORIGINS if not o.startswith("r\"")]
    _regex_origins = [o[2:-1] for o in CORS_ORIGINS if o.startswith("r\"")]

    app = Flask(__name__, static_folder=None)
    app.secret_key = SECRET_KEY

    CORS(
        app,
        origins=_plain_origins + _regex_origins,
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    )

    # Register route blueprints
    from .routes.dashboard import dashboard_bp
    from .routes.financial_profile import financial_bp
    from .routes.scenarios import scenarios_bp
    from .routes.recommendations import recommendations_bp
    from .routes.health_center import health_bp
    from .routes.pricing import pricing_bp
    from .routes.auth import auth_bp
    from .routes.ai import ai_bp

    app.register_blueprint(dashboard_bp)
    app.register_blueprint(financial_bp)
    app.register_blueprint(scenarios_bp)
    app.register_blueprint(recommendations_bp)
    app.register_blueprint(health_bp)
    app.register_blueprint(pricing_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(ai_bp)

    # Frontend serving (SPA)
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_frontend(path):
        file_path = dist_path / path
        index_file = dist_path / 'index.html'

        if path and file_path.exists() and file_path.is_file():
            return send_file(str(file_path))

        if index_file.exists():
            return send_file(str(index_file))

        return 'Frontend not built yet. Run: npm run build', 404

    @app.errorhandler(404)
    def not_found(error):
        if request.path.startswith('/api/'):
            return jsonify({'error': 'Not found'}), 404
        return serve_frontend(request.path.lstrip('/'))

    @app.errorhandler(500)
    def server_error(error):
        msg = f"SERVER ERROR: {error}\n"
        append_log(msg)
        append_log(''.join(traceback.format_exception(type(error), error, error.__traceback__)))
        print(msg, flush=True)
        return jsonify({'error': 'Internal server error'}), 500

    return app


app = create_app()


if __name__ == '__main__':
    from .config import PORT, DEBUG
    app.run(host='0.0.0.0', port=PORT, debug=DEBUG)
