from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..extensions import db
from ..models import LoanApplication

bp = Blueprint('loans', __name__, url_prefix='/api/loans')

@bp.route('/', methods=['POST'])
@jwt_required()
def create_loan():
    user_id = get_jwt_identity()
    data = request.get_json()
    loan = LoanApplication(user_id=user_id, amount=data['amount'], term=data['term'])
    # optionally call ML model to compute ml_score
    from ..ml_model import score_application
    loan.ml_score = score_application(data)
    db.session.add(loan)
    db.session.commit()
    return jsonify({'id': loan.id, 'ml_score': loan.ml_score}), 201

@bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_loan(id):
    loan = LoanApplication.query.get_or_404(id)
    return jsonify({
        'id': loan.id,
        'amount': str(loan.amount),
        'term': loan.term,
        'ml_score': loan.ml_score,
        'status': loan.status
    })
