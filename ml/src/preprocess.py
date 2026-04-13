from __future__ import annotations

from typing import Iterable

import pandas as pd


ANSWER_COLUMNS = [f"q{i}" for i in range(1, 11)]
FEATURE_COLUMNS = ANSWER_COLUMNS + [
    "score",
    "score_percentage",
    "correct_answers",
    "average_time_per_question",
    "temps",
]
TARGET_COLUMN = "niveau"
REQUIRED_COLUMNS = FEATURE_COLUMNS + [TARGET_COLUMN]


def validate_required_columns(df: pd.DataFrame) -> None:
    """Ensure all required columns exist."""
    missing = [column for column in REQUIRED_COLUMNS if column not in df.columns]
    if missing:
        raise ValueError(f"Missing required columns: {missing}")


def validate_missing_values(df: pd.DataFrame) -> None:
    """Ensure no missing values are present in required columns."""
    missing_counts = df[REQUIRED_COLUMNS].isnull().sum()
    missing_counts = missing_counts[missing_counts > 0]
    if not missing_counts.empty:
        raise ValueError(
            "Missing values found in dataset:\n"
            f"{missing_counts.to_string()}"
        )


def validate_answer_columns(df: pd.DataFrame, answer_columns: Iterable[str] = ANSWER_COLUMNS) -> None:
    """Ensure QCM answer columns only contain 0 or 1."""
    for column in answer_columns:
        invalid_mask = ~df[column].isin([0, 1])
        if invalid_mask.any():
            raise ValueError(f"Column '{column}' contains values other than 0 or 1.")


def validate_score_coherence(df: pd.DataFrame) -> None:
    """Ensure computed score fields are coherent with the answers."""
    computed_correct_answers = df[ANSWER_COLUMNS].sum(axis=1)
    if not computed_correct_answers.equals(df["correct_answers"]):
        raise ValueError("The 'correct_answers' column is not coherent with q1 to q10.")

    if not computed_correct_answers.equals(df["score"]):
        raise ValueError("The 'score' column is not coherent with q1 to q10.")

    computed_percentage = (computed_correct_answers / len(ANSWER_COLUMNS)) * 100
    if not (computed_percentage.round(2) == df["score_percentage"].round(2)).all():
        raise ValueError("The 'score_percentage' column is not coherent with the score.")

    computed_average_time = (df["temps"] / len(ANSWER_COLUMNS)).round(2)
    if not (computed_average_time == df["average_time_per_question"].round(2)).all():
        raise ValueError(
            "The 'average_time_per_question' column is not coherent with total time."
        )


def validate_dataset(df: pd.DataFrame) -> None:
    """Run all dataset validation checks."""
    validate_required_columns(df)
    validate_missing_values(df)
    validate_answer_columns(df)
    validate_score_coherence(df)


def prepare_features_and_target(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series]:
    """Validate the dataset and return X and y."""
    validate_dataset(df)
    X = df[FEATURE_COLUMNS].copy()
    y = df[TARGET_COLUMN].copy()
    return X, y
