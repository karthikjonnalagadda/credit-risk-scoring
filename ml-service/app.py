# ml-service/app.py
import os
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
import pandas as pd
from dotenv import load_dotenv

from utils import load_joblib, load_json, ensure_df, predict_with_pipeline

load_dotenv()

MODEL_PATH = os.getenv("MODEL_PATH", "model_artifacts/pipeline.joblib")
METADATA_PATH = os.getenv("METADATA_PATH", "model_artifacts/metadata.json")
FEATURES_PATH = os.getenv("FEATURES_PATH", "model_artifacts/transformed_feature_names.json")

app = FastAPI(title="ML Service - XGBoost Credit Risk", version="1.0")

# dynamic load
try:
    pipeline = load_joblib(MODEL_PATH)
except Exception as e:
    pipeline = None
    print(f"Warning: Could not load pipeline at startup: {e}")

metadata = {}
if os.path.exists(METADATA_PATH):
    try:
        metadata = load_json(METADATA_PATH)
    except Exception:
        metadata = {}

# Pydantic model for a single prediction input
class SingleInput(BaseModel):
    # allow arbitrary fields; we will accept any keys and coerce
    __root__: Dict[str, Any]

class BatchInput(BaseModel):
    data: List[Dict[str, Any]] = Field(..., description="List of records")

@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": pipeline is not None}

@app.get("/metadata")
def get_metadata():
    return metadata

@app.post("/predict")
def predict(payload: BatchInput):
    if pipeline is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    try:
        df = ensure_df(payload.data)
        preds = predict_with_pipeline(pipeline, df)
        return {"predictions": preds["predictions"], "probabilities": preds.get("probabilities", None)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/predict_single")
def predict_single(payload: SingleInput):
    if pipeline is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    try:
        data = payload.__root__
        df = ensure_df([data])
        preds = predict_with_pipeline(pipeline, df)
        return {"prediction": preds["predictions"][0], "probability": preds.get("probabilities", [None])[0]}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
