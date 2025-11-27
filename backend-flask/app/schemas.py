from marshmallow import fields, validates, ValidationError
from marshmallow_sqlalchemy import SQLAlchemyAutoSchema
from .models import User, Application
from .extensions import db

class UserSchema(SQLAlchemyAutoSchema):
    class Meta:
        model = User
        load_instance = True
        include_fk = True
        sqla_session = db.session
        exclude = ("password_hash",)

    id = fields.Int(dump_only=True)
    email = fields.Email(required=True)
    name = fields.Str(allow_none=True)
    role = fields.Str(allow_none=True)
    # subject expected to be optional string — validation enforces this
    subject = fields.Str(allow_none=True, missing=None)
    created_at = fields.DateTime(dump_only=True)

    @validates("subject")
    def validate_subject(self, value):
        if value is None:
            return
        if not isinstance(value, str):
            raise ValidationError("Subject must be a string")


class ApplicationSchema(SQLAlchemyAutoSchema):
    class Meta:
        model = Application
        load_instance = True
        include_fk = True
        sqla_session = db.session

    id = fields.Int(dump_only=True)
    user_id = fields.Int(required=True)
    company_name = fields.Str(allow_none=True)
    product_name = fields.Str(allow_none=True)
    requested_amount = fields.Float(allow_none=True)
    attributes = fields.Raw(allow_none=True)
    status = fields.Str(allow_none=True)
    ml_score = fields.Float(allow_none=True)
    created_at = fields.DateTime(dump_only=True)
    updated_at = fields.DateTime(dump_only=True)
