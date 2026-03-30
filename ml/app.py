import pickle
from typing import Any, Dict, List, Tuple

import numpy as np
import pandas as pd
from flask import Flask, jsonify, request

import diabetes_preprocessing  # noqa: F401  (ensures the transformer module is importable during unpickling)


app = Flask(__name__)

# Heart features (as requested in the original prompt)
HEART_FEATURES: List[str] = ["age", "sex", "cp", "trestbps", "chol", "thalach"]

# Diabetes features (Pima Indians Diabetes)
DIABETES_FEATURES: List[str] = [
    "Pregnancies",
    "Glucose",
    "BloodPressure",
    "SkinThickness",
    "Insulin",
    "BMI",
    "DiabetesPedigreeFunction",
    "Age",
]


def _load_pickle(model_path: str):
    try:
        with open(model_path, "rb") as f:
            return pickle.load(f)
    except FileNotFoundError as e:
        raise RuntimeError(f"Could not find '{model_path}'. Please train the model first.") from e


def _load_models() -> Tuple[Any, Any]:
    # Heart: support both the legacy `model.pkl` and a dedicated `heart_model.pkl`.
    heart_model = None
    heart_paths = ["heart_model.pkl", "model.pkl"]
    for p in heart_paths:
        try:
            heart_model = _load_pickle(p)
            break
        except RuntimeError:
            continue
    if heart_model is None:
        raise RuntimeError(
            "No Heart model found. Train it with `python train_model.py` "
            "or `python train_heart_model.py` (creates `heart_model.pkl`)."
        )

    # Diabetes
    diabetes_model = _load_pickle("diabetes_model.pkl")
    return heart_model, diabetes_model


HEART_MODEL, DIABETES_MODEL = _load_models()


def _is_number(value: Any) -> bool:
    return isinstance(value, (int, float)) and np.isfinite(value)


def validate_input(data: Any) -> Tuple[str, Dict[str, float]]:
    """
    Validate and coerce request JSON into a numeric feature dict.

    Expected JSON:
    {
      "task": "heart" | "diabetes",   // optional, defaults to "heart"
      ... task-specific features ...
    }
    """
    if not isinstance(data, dict):
        raise ValueError("Request JSON body must be an object.")

    task = data.get("task", "heart")
    if task not in ("heart", "diabetes"):
        raise ValueError("Field 'task' must be either 'heart' or 'diabetes'.")

    features_list = HEART_FEATURES if task == "heart" else DIABETES_FEATURES

    missing = [k for k in features_list if k not in data]
    if missing:
        raise ValueError(f"Missing required fields for task '{task}': {missing}")

    out: Dict[str, float] = {}
    for feature in features_list:
        v = data.get(feature)
        if not _is_number(v):
            raise ValueError(f"Field '{feature}' must be a finite number.")
        out[feature] = float(v)

    # Light sanity checks (task-specific)
    if task == "heart":
        if not (0 <= out["age"] <= 120):
            raise ValueError("Field 'age' must be between 0 and 120.")
        if out["sex"] not in (0.0, 1.0):
            raise ValueError("Field 'sex' must be 0 or 1.")
        if not (0 <= out["cp"] <= 3):
            raise ValueError("Field 'cp' must be between 0 and 3.")
        if out["trestbps"] <= 0:
            raise ValueError("Field 'trestbps' must be > 0.")
        if out["chol"] <= 0:
            raise ValueError("Field 'chol' must be > 0.")
        if out["thalach"] <= 0:
            raise ValueError("Field 'thalach' must be > 0.")
    else:
        # Diabetes dataset expects non-negative values (zeros may represent missing).
        if out["Age"] < 0:
            raise ValueError("Field 'Age' must be >= 0.")
        if out["Pregnancies"] < 0:
            raise ValueError("Field 'Pregnancies' must be >= 0.")
        # Keep other checks minimal so users can pass zeros for missing values.
        for k in features_list:
            if out[k] < 0:
                raise ValueError(f"Field '{k}' must be >= 0.")

    return task, out


@app.post("/predict")
def predict():
    try:
        payload = request.get_json(silent=True)
        if payload is None:
            return jsonify({"error": "Invalid or missing JSON body."}), 400

        task, features = validate_input(payload)

        if task == "heart":
            X = pd.DataFrame([{f: features[f] for f in HEART_FEATURES}], columns=HEART_FEATURES).astype(float)
            model = HEART_MODEL
        else:
            X = pd.DataFrame([{f: features[f] for f in DIABETES_FEATURES}], columns=DIABETES_FEATURES).astype(float)
            model = DIABETES_MODEL

        if not hasattr(model, "predict_proba"):
            return jsonify({"error": "Loaded model does not support probability output (predict_proba)."}), 500

        proba_1 = float(model.predict_proba(X)[0][1])
        pred = int(model.predict(X)[0])
        return jsonify({"prediction": pred, "probability": proba_1})
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Prediction failed: {type(e).__name__}"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

