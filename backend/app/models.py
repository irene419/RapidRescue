import secrets
from datetime import datetime, timezone

from werkzeug.security import check_password_hash, generate_password_hash

from .extensions import db

STATUSES = ["submitted", "under_review", "assistance_assigned", "resolved"]

# Statuses only move forward
STATUS_TRANSITIONS = {
    "submitted": {"under_review", "resolved"},
    "under_review": {"assistance_assigned", "resolved"},
    "assistance_assigned": {"resolved"},
    "resolved": set(),
}


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def iso(dt):
    return dt.isoformat() + "Z"


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(10), nullable=False, default="user")
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)  # scrypt

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email, "role": self.role}


def generate_reference():
    year = datetime.now(timezone.utc).year
    for _ in range(10):
        ref = f"RR-{year}-{secrets.token_hex(3).upper()}"
        if not EmergencyReport.query.filter_by(reference=ref).first():
            return ref
    raise RuntimeError("Could not generate a unique reference")


class EmergencyReport(db.Model):
    __tablename__ = "emergency_reports"

    id = db.Column(db.Integer, primary_key=True)
    reference = db.Column(db.String(20), unique=True, nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    category = db.Column(db.String(20), nullable=False)
    description = db.Column(db.Text, nullable=False, default="")
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    location_description = db.Column(db.String(255), nullable=False, default="")
    status = db.Column(db.String(25), nullable=False, default="submitted", index=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    # Lets admin endpoints read report.user.name and report.user.email
    user = db.relationship("User")

    def to_dict(self, include_user=False):
        data = {
            "reference": self.reference,
            "category": self.category,
            "description": self.description,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "location_description": self.location_description,
            "status": self.status,
            "created_at": iso(self.created_at),
            "updated_at": iso(self.updated_at),
        }
        if include_user:
            data["user"] = {"name": self.user.name, "email": self.user.email}
        return data