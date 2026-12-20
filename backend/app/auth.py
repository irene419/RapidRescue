from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    get_jwt,
    set_access_cookies,
    unset_jwt_cookies,
    verify_jwt_in_request,
)
from flask_limiter.util import get_remote_address
from werkzeug.security import check_password_hash, generate_password_hash

from .extensions import db, limiter
from .models import User
from .schemas import validate_login, validate_register
from .security import login_required
from .tokens import revoke

bp = Blueprint("auth", __name__)

# Used so a login for an unknown email takes about as long as a real one
DUMMY_HASH = generate_password_hash("not-a-real-password")


def _login_key():
    """Limit failed logins per IP and email, so one account can't be brute-forced."""
    data = request.get_json(silent=True)
    email = data.get("email", "") if isinstance(data, dict) else ""
    return f"{get_remote_address()}|{str(email).strip().lower()[:120]}"


def _session_response(user, status=200):
    response = jsonify(user=user.to_dict())
    response.status_code = status
    set_access_cookies(response, create_access_token(identity=str(user.id)))
    return response


@bp.post("/register")
@limiter.limit("10 per hour")
def register():
    clean, errors = validate_register(request.get_json(silent=True))
    if errors:
        return jsonify(errors=errors), 400
    if User.query.filter_by(email=clean["email"]).first():
        return jsonify(errors={"email": "An account with this email already exists."}), 409

    user = User(name=clean["name"], email=clean["email"], role="user")  # never admin
    user.set_password(clean["password"])
    db.session.add(user)
    db.session.commit()
    return _session_response(user, 201)


@bp.post("/login")
@limiter.limit("30 per hour")
@limiter.limit("5 per 15 minutes", key_func=_login_key, deduct_when=lambda r: r.status_code >= 400)
def login():
    clean, errors = validate_login(request.get_json(silent=True))
    if errors:
        return jsonify(errors=errors), 400

    user = User.query.filter_by(email=clean["email"]).first()
    if user is None:
        check_password_hash(DUMMY_HASH, clean["password"])
        valid = False
    else:
        valid = user.check_password(clean["password"])

    if not valid:
        # %r escapes newlines, so nobody can forge log lines
        current_app.logger.warning(
            "Failed login for %r from %s", clean["email"], get_remote_address()
        )
        return jsonify(errors={"form": "Invalid email or password."}), 401
    return _session_response(user)


@bp.post("/logout")
def logout():
    response = jsonify(message="Logged out.")
    try:
        verify_jwt_in_request(optional=True)
        payload = get_jwt()
        if payload:
            revoke(payload["jti"])  # the old token can no longer be replayed
    except Exception:  # logout must always clear the cookie, even if the token is bad
        db.session.rollback()
    unset_jwt_cookies(response)
    return response


@bp.get("/me")
@login_required
def me(user):
    return jsonify(user=user.to_dict())