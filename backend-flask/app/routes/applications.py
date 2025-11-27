# credit-risk-system/backend/.../applications.py
from flask import Blueprint, request, jsonify, current_app, abort
from ..extensions import db
from ..models import Application, User
from ..schemas import ApplicationSchema
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

CLIENT_ID = "896904563360-p3r5sr938061js44lt4dm3s63un1qmmj.apps.googleusercontent.com"

bp = Blueprint("applications", __name__, url_prefix="/applications")
app_schema = ApplicationSchema()
apps_schema = ApplicationSchema(many=True)


def verify_google_id_token(token: str):
    """
    Verifies a Google ID token and returns the idinfo dict.
    Raises ValueError on invalid token (matching google lib behavior).
    """
    # note: google library will verify signature, expiry, aud automatically
    idinfo = id_token.verify_oauth2_token(token, google_requests.Request(), CLIENT_ID)
    return idinfo


def get_identity_from_request():
    """
    Try internal JWT first (flask_jwt_extended). If that fails,
    try to verify the Bearer token as a Google ID token and map the
    Google account to an internal User record (by email).
    Returns the identity as a string (same shape as get_jwt_identity()).
    Aborts with 401 on failure.
    """
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        abort(401, description="Missing Authorization header")

    token = auth.split(" ", 1)[1].strip()
    # 1) Try internal JWT verification
    try:
        # verify_jwt_in_request will raise if invalid/expired/etc.
        verify_jwt_in_request()
        return get_jwt_identity()
    except Exception:
        # 2) Fallback: try Google ID token verification
        try:
            idinfo = verify_google_id_token(token)
        except Exception as e:
            # invalid google token
            current_app.logger.warning("Token verification failed: %s", e)
            abort(401, description="Invalid token")

        # Map Google account to internal user by email
        email = idinfo.get("email")
        if not email:
            abort(401, description="Google token missing email")

        user = User.query.filter_by(email=email).first()
        if not user:
            # Option: create a user here automatically instead of aborting.
            # For security/audit reasons, we abort by default.
            current_app.logger.info("Unknown Google user attempted access: %s", email)
            abort(401, description="Unknown Google user")

        return str(user.id)


def is_admin(identity):
    """
    Identity is expected to be numeric (user id) in string form.
    """
    try:
        uid = int(identity)
    except Exception:
        return False
    u = User.query.get(uid)
    return bool(u and u.role == "admin")


@bp.route("", methods=["GET"])
def list_applications():
    identity = get_identity_from_request()
    page = int(request.args.get("page", 1))
    page_size = int(request.args.get("pageSize", 20))
    mine = request.args.get("mine", "false").lower() == "true"

    q = Application.query
    if mine:
        try:
            q = q.filter_by(user_id=int(identity))
        except Exception:
            # if identity is not numeric for some reason, return empty or 403
            abort(403, description="Invalid identity for 'mine' filter")

    total = q.count()
    items = q.order_by(Application.created_at.desc()).paginate(page=page, per_page=page_size, error_out=False).items
    return jsonify({"items": apps_schema.dump(items), "meta": {"total": total, "page": page, "pageSize": page_size}})


@bp.route("/<int:app_id>", methods=["GET"])
def get_application(app_id):
    identity = get_identity_from_request()
    app_obj = Application.query.get_or_404(app_id)
    # If it's not admin, and trying to access other user's application, forbid
    if app_obj.user_id != int(identity) and not is_admin(identity):
        return jsonify({"msg": "forbidden"}), 403
    return jsonify(app_schema.dump(app_obj))


@bp.route("", methods=["POST"])
def create_application():
    identity = get_identity_from_request()

    # NOTE: your frontend currently sends multipart/form-data with files.
    # Here we accept both JSON and form-data. If form-data, files are in request.files.
    if request.content_type and request.content_type.startswith("multipart/form-data"):
        # read payload part (assumed to be in a 'payload' field)
        payload_raw = request.form.get("payload")
        if payload_raw:
            from json import loads
            try:
                data = loads(payload_raw)
            except Exception:
                return jsonify({"msg": "invalid payload JSON"}), 400
        else:
            data = {}
        # TODO: handle request.files for uploaded documents (store and produce URLs)
        # For now we collect file metadata (filename) in uploadedDocumentsMeta
        uploaded_meta = []
        for f in request.files.getlist("documents"):
            # store file -> you should save to storage and produce URL
            # this is a simple placeholder storing filename only
            uploaded_meta.append({"name": f.filename, "url": ""})
        data["uploadedDocumentsMeta"] = uploaded_meta
    else:
        data = request.get_json() or {}

    # attach user id
    try:
        data["user_id"] = int(identity)
    except Exception:
        return jsonify({"msg": "invalid identity"}), 400

    # validate and persist
    try:
        app_obj = app_schema.load(data, session=db.session)
    except Exception as e:
        # marshmallow ValidationError will be raised; provide useful info
        return jsonify({"msg": "invalid payload", "detail": str(e)}), 400

    db.session.add(app_obj)
    db.session.commit()
    return jsonify(app_schema.dump(app_obj)), 201


@bp.route("/<int:app_id>", methods=["PUT"])
def update_application(app_id):
    identity = get_identity_from_request()
    app_obj = Application.query.get_or_404(app_id)

    if app_obj.user_id != int(identity) and not is_admin(identity):
        return jsonify({"msg": "forbidden"}), 403

    data = request.get_json() or {}
    updated = app_schema.load(data, instance=app_obj, partial=True, session=db.session)
    db.session.commit()
    return jsonify(app_schema.dump(updated))


@bp.route("/<int:app_id>/decision", methods=["POST"])
def set_decision(app_id):
    identity = get_identity_from_request()
    app_obj = Application.query.get_or_404(app_id)
    if not is_admin(identity):
        return jsonify({"msg": "admin only"}), 403

    data = request.get_json() or {}
    decision = data.get("decision")
    if decision not in ("approve", "reject"):
        return jsonify({"msg": "invalid decision"}), 400

    app_obj.status = "approved" if decision == "approve" else "rejected"
    db.session.commit()
    return jsonify({"msg": "ok", "application": app_schema.dump(app_obj)})
