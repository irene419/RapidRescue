from flask import Blueprint, jsonify, request

from .extensions import db, limiter
from .models import EmergencyReport, generate_reference
from .schemas import validate_report
from .security import login_required

bp = Blueprint("reports", __name__)


@bp.post("")
@limiter.limit("10 per hour")
@login_required
def create_report(user):
    clean, errors = validate_report(request.get_json(silent=True))
    if errors:
        return jsonify(errors=errors), 400

    report = EmergencyReport(reference=generate_reference(), user_id=user.id, **clean)
    db.session.add(report)
    db.session.commit()
    return jsonify(report=report.to_dict()), 201


@bp.get("")
@login_required
def list_my_reports(user):
    reports = (
        EmergencyReport.query.filter_by(user_id=user.id)
        .order_by(EmergencyReport.created_at.desc())
        .all()
    )
    return jsonify(reports=[r.to_dict() for r in reports])


@bp.get("/<reference>")
@login_required
def get_my_report(user, reference):
    # Filtering by user_id means other people's reports simply return 404
    report = EmergencyReport.query.filter_by(reference=reference, user_id=user.id).first()
    if report is None:
        return jsonify(error="Report not found."), 404
    return jsonify(report=report.to_dict())