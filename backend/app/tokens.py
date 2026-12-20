from .extensions import db, jwt
from .models import utcnow


class RevokedToken(db.Model):
    __tablename__ = "revoked_tokens"

    id = db.Column(db.Integer, primary_key=True)
    jti = db.Column(db.String(36), unique=True, nullable=False, index=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)


@jwt.token_in_blocklist_loader
def is_revoked(jwt_header, jwt_payload):
    found = db.session.query(RevokedToken.id).filter_by(jti=jwt_payload["jti"]).first()
    return found is not None


def revoke(jti):
    db.session.add(RevokedToken(jti=jti))
    db.session.commit()