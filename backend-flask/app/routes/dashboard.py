from flask import Blueprint, jsonify, current_app
from ..extensions import db
from ..models import Application
from flask_jwt_extended import jwt_required, get_jwt_identity

bp = Blueprint("dashboard", __name__, url_prefix="/dashboard")

@bp.route("/stats", methods=["GET"])
@jwt_required()
def stats():
    identity = get_jwt_identity()
    # admin-only
    from ..models import User
    u = User.query.get(int(identity))
    if not u or u.role != "admin":
        return jsonify({"msg": "admin only"}), 403

    total = Application.query.count()
    avg_ml = db.session.query(db.func.avg(Application.ml_score)).scalar() or 0
    pending = Application.query.filter_by(status="pending").count()
    approved = Application.query.filter_by(status="approved").count()
    rejected = Application.query.filter_by(status="rejected").count()
    return jsonify({
        "applicationsCount": total,
        "avgMlScore": float(avg_ml) if avg_ml is not None else None,
        "pending": pending,
        "approved": approved,
        "rejected": rejected
    })
