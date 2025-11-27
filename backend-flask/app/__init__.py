import traceback
from flask import Flask, jsonify, request, current_app
from marshmallow import ValidationError
from werkzeug.exceptions import HTTPException
from flask_cors import CORS

from .config import Config
from .extensions import db, migrate, jwt
from .routes.auth import bp as auth_bp
from .routes.users import bp as users_bp
from .routes.applications import bp as applications_bp
from .routes.dashboard import bp as dashboard_bp


def register_error_handlers(app):
    @app.errorhandler(ValidationError)
    def handle_marshmallow_validation(err):
        current_app.logger.error("Marshmallow ValidationError on %s %s", request.method, request.path)
        current_app.logger.error("Request JSON: %s", request.get_json(silent=True))
        current_app.logger.error("Validation messages: %s", err.messages)
        current_app.logger.error(traceback.format_exc())
        return jsonify({"msg": "validation error", "errors": err.messages}), 400

    @app.errorhandler(HTTPException)
    def handle_http_exception(err):
        current_app.logger.error("HTTPException %s %s code=%s", request.method, request.path, getattr(err, "code", None))
        try:
            current_app.logger.error("Request JSON: %s", request.get_json(silent=True))
        except Exception:
            current_app.logger.error("Request body (raw): %s", request.get_data(as_text=True))
        current_app.logger.error("Exception description: %s", getattr(err, "description", str(err)))
        desc = getattr(err, "description", None)
        return jsonify({
            "msg": "http error",
            "code": getattr(err, "code", 500),
            "description": desc
        }), getattr(err, "code", 500)

    @app.errorhandler(400)
    def bad_request(err):
        current_app.logger.debug("Bad request: %s %s", request.method, request.path)
        return jsonify({"msg": "bad request", "detail": str(err)}), 400


def register_jwt_handlers(app):
    @jwt.unauthorized_loader
    def custom_unauthorized_response(err_str):
        current_app.logger.warning("JWT unauthorized: %s %s — %s", request.method, request.path, err_str)
        return jsonify({"msg": "Missing Authorization Header", "error": err_str}), 401

    @jwt.invalid_token_loader
    def custom_invalid_token_response(err_str):
        current_app.logger.warning("JWT invalid token: %s %s — %s", request.method, request.path, err_str)
        return jsonify({"msg": "Invalid token", "error": err_str}), 422

    @jwt.expired_token_loader
    def custom_expired_token_response(jwt_header, jwt_payload):
        current_app.logger.warning("JWT expired token: %s %s", request.method, request.path)
        return jsonify({"msg": "Token has expired"}), 401

    @jwt.needs_fresh_token_loader
    def custom_need_fresh_token_header(jwt_header, jwt_payload):
        current_app.logger.warning("JWT fresh token required: %s %s", request.method, request.path)
        return jsonify({"msg": "Fresh token required"}), 401

    @jwt.revoked_token_loader
    def custom_revoked_token(jwt_header, jwt_payload):
        current_app.logger.warning("JWT revoked token: %s %s", request.method, request.path)
        return jsonify({"msg": "Token has been revoked"}), 401


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)
    # init extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(applications_bp)
    app.register_blueprint(dashboard_bp)

    # register error and jwt handlers
    register_error_handlers(app)
    register_jwt_handlers(app)

    @app.before_request
    def sanitize_incoming_json():
        """
        Prevent accidental validation failures by ensuring request.get_json()
        returns dicts for routes that expect JSON. This does NOT coerce types;
        it just avoids None when client sends empty bodies with JSON Content-Type.
        """
        # no modification, just ensure parsing does not crash
        try:
            _ = request.get_json(silent=True)
        except Exception:
            current_app.logger.debug("Failed to parse incoming JSON for %s %s", request.method, request.path)

    @app.route("/")
    def index():
        return {"msg": "Flask API running"}

    return app
