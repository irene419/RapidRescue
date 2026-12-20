import math
import re

from .models import STATUSES

CATEGORIES = {"medical", "accident", "fire", "security", "other"}
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _text(data, key):
    value = data.get(key)
    return value.strip() if isinstance(value, str) else None


def _number(value, low, high):
    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value)
        and low <= value <= high
    )


def password_error(password):
    if not isinstance(password, str) or len(password) < 8:
        return "Password must be at least 8 characters."
    if len(password) > 128:
        return "Password is too long."
    if not re.search(r"[A-Za-z]", password) or not re.search(r"\d", password):
        return "Password must contain a letter and a number."
    return None


def validate_register(data):
    if not isinstance(data, dict):
        return None, {"form": "Invalid request."}
    errors = {}
    name = _text(data, "name")
    email = _text(data, "email")
    password = data.get("password")

    if not name or not 2 <= len(name) <= 80:
        errors["name"] = "Name must be 2 to 80 characters."
    if not email or len(email) > 120 or not EMAIL_RE.match(email):
        errors["email"] = "Enter a valid email address."
    err = password_error(password)
    if err:
        errors["password"] = err
    if errors:
        return None, errors
    return {"name": name, "email": email.lower(), "password": password}, None


def validate_login(data):
    if not isinstance(data, dict):
        return None, {"form": "Invalid request."}
    email = _text(data, "email")
    password = data.get("password")
    if not email or not isinstance(password, str) or not password:
        return None, {"form": "Email and password are required."}
    return {"email": email.lower(), "password": password}, None


def validate_report(data):
    if not isinstance(data, dict):
        return None, {"form": "Invalid request."}
    errors = {}
    category = data.get("category")
    description = data.get("description", "")
    location_description = data.get("location_description", "")
    lat = data.get("latitude")
    lng = data.get("longitude")

    if category not in CATEGORIES:
        errors["category"] = "Select a valid emergency category."
    if not isinstance(description, str) or len(description.strip()) > 1000:
        errors["description"] = "Description must be 1000 characters or fewer."
    if not isinstance(location_description, str) or len(location_description.strip()) > 255:
        errors["location_description"] = "Location note must be 255 characters or fewer."
    if not _number(lat, -90, 90) or not _number(lng, -180, 180):
        errors["location"] = "A valid location is required."
    if errors:
        return None, errors
    return {
        "category": category,
        "description": description.strip(),
        "location_description": location_description.strip(),
        "latitude": float(lat),
        "longitude": float(lng),
    }, None


def validate_status(data):
    status = data.get("status") if isinstance(data, dict) else None
    if status not in STATUSES:
        return None, {"status": "Invalid status."}
    return {"status": status}, None