from flask import Blueprint, jsonify, request
from sqlalchemy import func

from .extensions import db, limiter
from .models import STATUS_TRANSITIONS, STATUSES, EmergencyReport, utcnow
from .schemas import validate_status
from .security import admin_required

bp = Blueprint("admin", __name__)


@bp.get("/stats")
@admin_required
def stats(admin):
    rows = db.session.query(EmergencyReport.status, func.count()).group_by(EmergencyReport.status).all()
    counts = {s: 0 for s in STATUSES}
    counts.update(dict(rows))
    return jsonify(total=sum(counts.values()), by_status=counts)


@bp.get("/reports")
@admin_required
def list_reports(admin):
    query = EmergencyReport.query
    status = request.args.get("status")
    if status in STATUSES:
        query = query.filter_by(status=status)
    reports = query.order_by(EmergencyReport.created_at.desc()).limit(500).all()
    return jsonify(reports=[r.to_dict(include_user=True) for r in reports])


@bp.get("/reports/<reference>")
@admin_required
def get_report(admin, reference):
    report = EmergencyReport.query.filter_by(reference=reference).first()
    if report is None:
        return jsonify(error="Report not found."), 404
    return jsonify(report=report.to_dict(include_user=True))


@bp.patch("/reports/<reference>/status")
@limiter.limit("60 per minute")
@admin_required
def update_status(admin, reference):
    report = EmergencyReport.query.filter_by(reference=reference).first()
    if report is None:
        return jsonify(error="Report not found."), 404

    clean, errors = validate_status(request.get_json(silent=True))
    if errors:
        return jsonify(errors=errors), 400

    if clean["status"] not in STATUS_TRANSITIONS[report.status]:
        return jsonify(errors={"status": "That status change is not allowed."}), 409

    report.status = clean["status"]
    report.updated_at = utcnow()
    db.session.commit()
    return jsonify(report=report.to_dict(include_user=True))