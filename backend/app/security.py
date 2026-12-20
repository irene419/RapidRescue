from functools import wraps

from flask import jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from .extensions import db
from .models import User


def _current_user():
    try:
        return db.session.get(User, int(get_jwt_identity()))
    except (TypeError, ValueError):
        return None


def login_required(fn):
    """Passes the logged-in user as the first argument."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        user = _current_user()
        if user is None:
            return jsonify(error="Authentication required."), 401
        return fn(user, *args, **kwargs)

    return wrapper


def admin_required(fn):
    """Role is checked against the database, never trusted from the token."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        user = _current_user()
        if user is None:
            return jsonify(error="Authentication required."), 401
        if user.role != "admin":
            return jsonify(error="Admin access required."), 403
        return fn(user, *args, **kwargs)

    return wrapper