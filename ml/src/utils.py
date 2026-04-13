from __future__ import annotations

from pathlib import Path
from typing import Any

import joblib
import pandas as pd


ROOT_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT_DIR / "data"
MODELS_DIR = ROOT_DIR / "models"
REPORTS_DIR = ROOT_DIR / "reports"
FIGURES_DIR = REPORTS_DIR / "figures"

DATASET_PATH = DATA_DIR / "qcm_niveau.csv"
MODEL_PATH = MODELS_DIR / "level_model.pkl"
BEST_MODEL_PATH = MODELS_DIR / "best_model.pkl"
LABEL_ENCODER_PATH = MODELS_DIR / "label_encoder.pkl"
METRICS_SUMMARY_PATH = REPORTS_DIR / "metrics_summary.txt"
MODEL_COMPARISON_PATH = REPORTS_DIR / "model_comparison.csv"


def ensure_directories() -> None:
    """Create all required project folders if they do not exist."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    FIGURES_DIR.mkdir(parents=True, exist_ok=True)


def save_object(obj: Any, path: Path) -> None:
    """Save a Python object with joblib."""
    ensure_directories()
    joblib.dump(obj, path)


def load_object(path: Path) -> Any:
    """Load a Python object previously saved with joblib."""
    return joblib.load(path)


def load_dataset(path: Path = DATASET_PATH) -> pd.DataFrame:
    """Load the generated dataset from CSV."""
    if not path.exists():
        raise FileNotFoundError(
            f"Dataset not found at {path}. Run generate_dataset.py first."
        )
    return pd.read_csv(path)


def write_text_report(path: Path, content: str) -> None:
    """Write a plain text report to disk."""
    ensure_directories()
    path.write_text(content, encoding="utf-8")


def print_title(title: str) -> None:
    """Print a visible title in the terminal."""
    line = "=" * len(title)
    print(f"\n{line}\n{title}\n{line}")


def print_path(label: str, path: Path) -> None:
    """Display a file path cleanly in the console."""
    print(f"{label}: {path}")
