"""
create_dummy_model.py
---------------------

This script creates a dummy ML model that mimics a real classifier.
It outputs a file: models/dummy_model.joblib

The model exposes:
    - predict_proba(X)
which returns a probability based on loan amount and term.

Run:
    python create_dummy_model.py
"""

import joblib
import os


class DummyModel:
    """
    A simple dummy classifier with a predict_proba() method.
    It produces a probability score based on the loan amount.
    """

    def predict_proba(self, X):
        """
        X must be a list of lists: [[amount, term], ...]
        """
        out = []
        for row in X:
            amount = float(row[0]) if row and len(row) > 0 else 0.0

            # Simple heuristic:
            # Higher loan amount → higher default probability (between 0.0 to 1.0)
            prob = min(0.99, amount / 100000.0)

            out.append([1 - prob, prob])
        return out


def main():
    os.makedirs("models", exist_ok=True)

    model = DummyModel()
    output_path = "models/dummy_model.joblib"

    joblib.dump(model, output_path)

    print(f"Dummy model created → {output_path}")


if __name__ == "__main__":
    main()
