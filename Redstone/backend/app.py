from flask import Flask, send_file, request, jsonify
from flask_cors import CORS
from pathlib import Path
import os
import traceback

print('LOADING backend.app from', __file__, flush=True)

def create_app():
    project_root = Path(__file__).resolve().parent.parent
    dist_path = project_root / 'dist'
    error_log_path = project_root / 'backend' / 'error.log'

    def append_log(message: str):
        error_log_path.parent.mkdir(parents=True, exist_ok=True)
        with open(error_log_path, 'a', encoding='utf-8') as f:
            f.write(message)

    app = Flask(__name__, static_folder=None)
    app.secret_key = os.environ.get('SECRET_KEY', 'redstone-dev-secret-change-in-prod')
    CORS(app, supports_credentials=True)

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
        log_entry = (
            f"FRONTEND request path={path} file_exists={file_path.exists()} "
            f"is_file={file_path.is_file()} index_exists={index_file.exists()}\n"
        )
        append_log(log_entry)
        print(log_entry, flush=True)

        if path and file_path.exists() and file_path.is_file():
            return send_file(str(file_path))

        if index_file.exists():
            return send_file(str(index_file))

        return 'Frontend not built yet. Run: npm run build', 404

    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        if request.path.startswith('/api/'):
            return jsonify({'error': 'Not found'}), 404
        return serve_frontend(request.path.lstrip('/'))

    @app.errorhandler(500)
    def server_error(error):
        log_entry = f"SERVER ERROR: {error}\n"
        append_log(log_entry)
        append_log(''.join(traceback.format_exception(type(error), error, error.__traceback__)))
        print('SERVER ERROR:', error, flush=True)
        traceback.print_exception(type(error), error, error.__traceback__)
        return jsonify({'error': 'Internal server error'}), 500

    return app


app = create_app()


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 3000))
    app.run(host='0.0.0.0', port=port, debug=True)
