from __future__ import annotations

from typing import Any

import numpy as np
from sklearn.base import BaseEstimator, TransformerMixin


class ZeroToNaNTransformer(BaseEstimator, TransformerMixin):
    """
    Replace 0 with NaN for selected columns.

    Defined in its own module so pickled models can be reliably unpickled by the Flask app.
    """

    def __init__(self, columns: list[str]):
        self.columns = columns

    def fit(self, X: Any, y: Any = None) -> "ZeroToNaNTransformer":
        return self

    def transform(self, X: Any) -> Any:
        X = X.copy()
        for col in self.columns:
            if col in X.columns:
                X[col] = X[col].replace(0, np.nan)
        return X

