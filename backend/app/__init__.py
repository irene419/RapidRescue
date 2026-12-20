from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.middleware.proxy_fix import ProxyFix

from .config import Config, check_production
from .extensions import db, jwt, limiter


def create_app(overrides=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    if overrides:
        app.config.update(overrides)

    if app.config["APP_ENV"] == "production":
        check_production(app.config)

    if app.config["PROXY_COUNT"]:
        n = app.config["PROXY_COUNT"]
        app.wsgi_app = ProxyFix(app.wsgi_app, x_for=n, x_proto=n)

    db.init_app(app)
    jwt.init_app(app)
    limiter.init_app(app)
    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["FRONTEND_ORIGIN"]}},
        supports_credentials=True,
        methods=["GET", "POST", "PATCH"],
        allow_headers=["Content-Type", "X-CSRF-TOKEN"],
    )

    from . import tokens  # noqa: F401  (registers the revoked token table and check)
    from .admin import bp as admin_bp
    from .auth import bp as auth_bp
    from .cli import create_admin
    from .reports import bp as reports_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(reports_bp, url_prefix="/api/reports")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.cli.add_command(create_admin)

    @app.after_request
    def security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Cache-Control"] = "no-store"
        # The API only returns JSON, so it never needs to load anything
        response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        if app.config["JWT_COOKIE_SECURE"]:
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response

    @app.errorhandler(404)
    def not_found(_):
        return jsonify(error="Not found."), 404

    @app.errorhandler(405)
    def not_allowed(_):
        return jsonify(error="Method not allowed."), 405

    @app.errorhandler(413)
    def too_large(_):
        return jsonify(error="Request too large."), 413

    @app.errorhandler(429)
    def rate_limited(_):
        return jsonify(error="Too many requests. Please try again later."), 429

    @app.errorhandler(500)
    def server_error(_):
        return jsonify(error="Something went wrong."), 500

    with app.app_context():
        db.create_all()  # also creates the new revoked_tokens table

    return app