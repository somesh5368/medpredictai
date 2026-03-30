import argparse
import pickle
from dataclasses import dataclass
from typing import Dict, Tuple, Any

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    classification_report,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier


FEATURES = ["age", "sex", "cp", "trestbps", "chol", "thalach"]
TARGET_COL = "target"

# Public CSV source that contains columns:
# age,sex,cp,trestbps,chol,thalach,target (plus extra columns)
DEFAULT_DATASET_URL = (
    "https://raw.githubusercontent.com/kb22/Heart-Disease-Prediction/master/dataset.csv"
)


@dataclass
class ModelResult:
    name: str
    model: BaseEstimator
    accuracy: float


def load_dataset(dataset_path: str | None, dataset_url: str) -> pd.DataFrame:
    """
    Load dataset from a local CSV path if provided, otherwise from a URL.
    """
    if dataset_path:
        df = pd.read_csv(dataset_path)
    else:
        # pandas can read HTTP(S) URLs directly
        df = pd.read_csv(dataset_url)
    return df


def preprocess(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series]:
    """
    Basic preprocessing:
    - Ensure numeric types
    - Fill missing feature values with median
    - X/y split
    """
    missing_cols = [c for c in FEATURES + [TARGET_COL] if c not in df.columns]
    if missing_cols:
        raise ValueError(
            f"Dataset is missing required columns: {missing_cols}. "
            f"Expected at least: {FEATURES + [TARGET_COL]}"
        )

    # Convert to numeric and coerce invalid values to NaN
    for col in FEATURES + [TARGET_COL]:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    # Handle missing values in features
    X = df[FEATURES].copy()
    X = X.fillna(X.median(numeric_only=True))

    # Drop rows where target is missing after conversion
    df = df.dropna(subset=[TARGET_COL])
    y = df[TARGET_COL].astype(int)

    return X, y


def build_models(random_state: int = 42) -> Dict[str, BaseEstimator]:
    """
    Train the 3 requested classifiers.
    """
    models: Dict[str, BaseEstimator] = {
        "logistic_regression": Pipeline(
            steps=[
                # Logistic Regression tends to work better with scaling.
                ("scaler", StandardScaler()),
                (
                    "model",
                    LogisticRegression(
                        max_iter=1000,
                        random_state=random_state,
                    ),
                ),
            ]
        ),
        "decision_tree": DecisionTreeClassifier(random_state=random_state),
        "random_forest": RandomForestClassifier(
            n_estimators=300,
            random_state=random_state,
            n_jobs=-1,
        ),
    }
    return models


def evaluate_model(name: str, model: BaseEstimator, X_test: Any, y_test: Any) -> ModelResult:
    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)

    print(f"\n=== {name} Evaluation ===")
    print(f"Accuracy: {acc:.4f}")
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    print("Classification Report:")
    print(classification_report(y_test, y_pred))

    return ModelResult(name=name, model=model, accuracy=acc)


def select_best(results: Dict[str, ModelResult]) -> ModelResult:
    """
    Select best by highest accuracy.
    Prefer Random Forest in ties.
    """
    best_acc = max(r.accuracy for r in results.values())
    candidates = [r for r in results.values() if abs(r.accuracy - best_acc) < 1e-12]

    # Tie-breaker: Random Forest
    for r in candidates:
        if r.name == "random_forest":
            return r
    return candidates[0]


def main() -> None:
    parser = argparse.ArgumentParser(description="Train Disease Prediction model and save as model.pkl")
    parser.add_argument("--dataset-path", default=None, help="Path to a local CSV dataset (optional)")
    parser.add_argument(
        "--dataset-url",
        default=DEFAULT_DATASET_URL,
        help="URL for the Heart Disease CSV dataset (used if --dataset-path is not provided)",
    )
    parser.add_argument("--output-model", default="model.pkl", help="Output path for the pickled best model")
    parser.add_argument("--test-size", type=float, default=0.2, help="Test split size (default: 0.2)")
    parser.add_argument("--random-state", type=int, default=42, help="Random seed (default: 42)")
    args = parser.parse_args()

    print("Loading dataset...")
    df = load_dataset(args.dataset_path, args.dataset_url)

    print("Preprocessing (missing values + X/y split)...")
    X, y = preprocess(df)

    # Ensure the target is 0/1
    unique_targets = sorted(y.unique().tolist())
    if not set(unique_targets).issubset({0, 1}):
        raise ValueError(f"Target values must be 0/1. Found: {unique_targets}")

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=args.test_size,
        random_state=args.random_state,
        stratify=y,
    )

    print(f"Training set: {X_train.shape}, Test set: {X_test.shape}")

    models = build_models(random_state=args.random_state)

    results: Dict[str, ModelResult] = {}
    for model_name, model in models.items():
        print(f"\nFitting {model_name}...")
        model.fit(X_train, y_train)
        results[model_name] = evaluate_model(model_name, model, X_test, y_test)

    print("\n=== Model Comparison (Accuracy) ===")
    for name, r in sorted(results.items(), key=lambda kv: kv[1].accuracy, reverse=True):
        print(f"{name}: {r.accuracy:.4f}")

    best = select_best(results)
    print(f"\nBest model selected: {best.name} (accuracy={best.accuracy:.4f})")

    # Bonus: print feature importance for Random Forest
    if best.name == "random_forest":
        rf_model: RandomForestClassifier = best.model  # type: ignore[assignment]
        importances = rf_model.feature_importances_
        importance_pairs = sorted(
            zip(FEATURES, importances),
            key=lambda x: x[1],
            reverse=True,
        )
        print("\n=== Random Forest Feature Importance ===")
        for feature, score in importance_pairs:
            print(f"{feature}: {score:.6f}")

    print(f"\nSaving best model to {args.output_model} ...")
    with open(args.output_model, "wb") as f:
        pickle.dump(best.model, f)

    print("Done.")


if __name__ == "__main__":
    main()

