# ml-service/utils.py
import json
import joblib
import os
from typing import List, Dict, Any
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.base import BaseEstimator
from dotenv import load_dotenv

load_dotenv()

def save_joblib(obj: Any, path: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    joblib.dump(obj, path)

def load_joblib(path: str) -> Any:
    return joblib.load(path)

def save_json(obj: Dict, path: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, indent=2)

def load_json(path: str) -> Dict:
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def ensure_df(data: Any, columns: List[str] = None) -> pd.DataFrame:
    """
    Ensure input is a pandas DataFrame.
    Accepts dict, list-of-dicts, pandas.DataFrame.
    """
    if isinstance(data, pd.DataFrame):
        df = data.copy()
    else:
        df = pd.DataFrame(data)
    if columns is not None:
        # reindex so missing columns get NaN
        df = df.reindex(columns=columns)
    return df

def predict_with_pipeline(pipeline: Pipeline, df: pd.DataFrame) -> Dict:
    """
    Given a fitted sklearn pipeline (preprocessor + model), return predictions and probabilities.
    Expects pipeline that transforms and then predicts.
    """
    preds = pipeline.predict(df)
    # try predict_proba if supported
    proba = None
    try:
        proba = pipeline.predict_proba(df)
    except Exception:
        # if pipeline does not expose predict_proba, try to access final estimator
        final = pipeline.named_steps.get(list(pipeline.named_steps.keys())[-1])
        if hasattr(final, "predict_proba"):
            X_trans = pipeline.named_steps[next(k for k in pipeline.named_steps if k != list(pipeline.named_steps.keys())[-1])].transform(df) if hasattr(pipeline, "named_steps") else df
            proba = final.predict_proba(X_trans)
    result = {"predictions": preds.tolist()}
    if proba is not None:
        # take probability of positive class if 2d
        if proba.ndim == 2 and proba.shape[1] >= 2:
            result["probabilities"] = proba[:, 1].tolist()
        else:
            result["probabilities"] = proba.tolist()
    return result
