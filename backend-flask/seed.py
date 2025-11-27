# seed.py
from app import create_app
from app.extensions import db
from app.models import User

app = create_app()
with app.app_context():
    db.create_all()
    email = "admin@example.com"
    existing = User.query.filter_by(email=email).first()
    if existing:
        print("Admin already exists:", existing.email)
    else:
        admin = User(email=email, name="Admin", role="admin")
        admin.set_password("adminpass")   # change as needed
        db.session.add(admin)
        db.session.commit()
        print("Created admin:", admin.email)
