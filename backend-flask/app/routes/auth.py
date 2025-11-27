from flask import Blueprint, request, jsonify, current_app
from ..extensions import db
from ..models import User
from ..schemas import UserSchema
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, get_jwt

bp = Blueprint("auth", __name__, url_prefix="/auth")
user_schema = UserSchema()


@bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")
    name = data.get("name")

    if not email or not password:
        return jsonify({"msg": "email and password required"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"msg": "email already exists"}), 400

    user = User(email=email, name=name)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    result = user_schema.dump(user)
    return jsonify({"user": result}), 201


@bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"msg": "email and password required"}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"msg": "invalid credentials"}), 401

    # IMPORTANT: use string identity to avoid non-string 'sub' claim
    token = create_access_token(identity=str(user.id), additional_claims={"role": user.role, "email": user.email})
    user_data = user_schema.dump(user)
    current_app.logger.debug("User logged in: %s", user.email)
    return jsonify({"token": token, "user": user_data}), 200


@bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    identity = get_jwt_identity()
    # identity will be the string user.id
    from ..models import User as UserModel
    user = UserModel.query.get(int(identity))
    if not user:
        return jsonify({"msg": "user not found"}), 404
    return jsonify({"user": user_schema.dump(user)})
