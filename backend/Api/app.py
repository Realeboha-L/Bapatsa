
from flask import Flask

from backend.Api.config import Config
from backend.Api.extensions import db, jwt
from backend.Api import Models

from backend.Api.Modules.Authentication import auth_bp
from backend.Api.Modules.Categories import categories_bp
from backend.Api.Modules.Districts import districts_bp
from backend.Api.Modules.Listings import listings_bp


def create_app(config_class=Config):
    app = Flask(__name__)

    app.config.from_object(config_class)

    if not app.config.get("SECRET_KEY"):
        raise RuntimeError("SECRET_KEY is not configured.")

    if not app.config.get("SQLALCHEMY_DATABASE_URI"):
        raise RuntimeError("DATABASE_URL is not configured.")

    if not app.config.get("JWT_SECRET_KEY"):
        raise RuntimeError("JWT_SECRET_KEY is not configured.")

    # Initialize extensions.
    db.init_app(app)
    jwt.init_app(app)

    # Register API blueprints.
    app.register_blueprint(
        auth_bp,
        url_prefix="/api/v1/auth",
    )

    app.register_blueprint(
        categories_bp,
        url_prefix="/api/v1/categories",
    )

    app.register_blueprint(
        districts_bp,
        url_prefix="/api/v1/districts",
    )

    app.register_blueprint(
        listings_bp,
        url_prefix="/api/v1/listings",
    )

    # Health check.
    @app.route("/")
    def index():
        return {
            "application": "Bapatsa API",
            "status": "running",
        }

    return app
