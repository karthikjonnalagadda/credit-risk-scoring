from flask import Blueprint, request, jsonify, current_app
from ..extensions import db
from ..models import User
from ..schemas import UserSchema
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt

bp = Blueprint("users", __name__, url_prefix="/users")
user_schema = UserSchema()
users_schema = UserSchema(many=True)


def is_admin(identity):
    try:
        # identity is stringified id
        uid = int(identity)
    except Exception:
        return False
    # load user
    u = User.query.get(uid)
    return u and u.role == "admin"


@bp.route("", methods=["GET"])
@jwt_required()
def list_users():
    identity = get_jwt_identity()
    if not is_admin(identity):
        return jsonify({"msg": "admin only"}), 403

    try:
        page = int(request.args.get("page", 1))
    except Exception:
        page = 1
    try:
        page_size = int(request.args.get("pageSize", 20))
    except Exception:
        page_size = 20

    q = User.query
    total = q.count()
    users = q.paginate(page=page, per_page=page_size, error_out=False).items
    return jsonify({"items": users_schema.dump(users), "meta": {"total": total, "page": page, "pageSize": page_size}})
