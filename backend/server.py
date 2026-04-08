from flask import Flask, send_from_directory
from pathlib import Path


def create_app():
    frontend_dir = str(Path(__file__).resolve().parent.parent / "frontend")

    app = Flask(__name__, static_folder=frontend_dir, static_url_path="")

    from backend.api.game_routes import game_bp
    from backend.api.admin_routes import admin_bp

    app.register_blueprint(game_bp, url_prefix="/api/game")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")

    @app.route("/")
    def index():
        return send_from_directory(frontend_dir, "index.html")

    return app
