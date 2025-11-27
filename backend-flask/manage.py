from app import create_app
from flask.cli import FlaskGroup
from app.extensions import db
from app.models import User, LoanApplication

app = create_app()
cli = FlaskGroup(app)

if __name__ == '__main__':
    cli()
