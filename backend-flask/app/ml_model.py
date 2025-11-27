# load your trained model (pickle / joblib / TF) and provide a function score_application
import joblib, os
MODEL_PATH = os.getenv('MODEL_PATH', '/app/models/spam_model.pkl')
_model = None

def _load():
    global _model
    if _model is None:
        _model = joblib.load(MODEL_PATH)
    return _model

def score_application(data: dict) -> float:
    model = _load()
    # create feature vector from data the same way as training
    features = [data.get('amount',0), data.get('term',0)]
    score = model.predict_proba([features])[0,1] if hasattr(model, 'predict_proba') else float(model.predict([features])[0])
    return float(score)
