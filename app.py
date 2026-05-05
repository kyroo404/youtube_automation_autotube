from flask import Flask
from config import Config
from models import db
import os


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Ensure upload folder exists
    os.makedirs(app.config.get("UPLOAD_FOLDER", "static/uploads"), exist_ok=True)
    os.makedirs("static/uploads/audio", exist_ok=True)
    os.makedirs("static/uploads/videos", exist_ok=True)

    # Initialize database
    db.init_app(app)

    with app.app_context():
        db.create_all()

    # Register route blueprints
    from routes.auth_routes import auth_bp
    from routes.dashboard_routes import dashboard_bp
    from routes.generator_routes import generator_bp
    from routes.api_routes import api_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(generator_bp)
    app.register_blueprint(api_bp, url_prefix="/api")

    # Root route — splash page
    @app.route("/")
    def index():
        from flask import render_template
        return render_template("splash.html")

    # Landing page
    @app.route("/home")
    def home():
        from flask import render_template
        return render_template("landing.html")

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)
