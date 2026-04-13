from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd

from preprocess import ANSWER_COLUMNS, FEATURE_COLUMNS
from utils import BEST_MODEL_PATH, LABEL_ENCODER_PATH, load_object, print_title


def validate_prediction_inputs(responses: list[int], total_time: float) -> None:
    """Validate raw prediction inputs."""
    if len(responses) != 10:
        raise ValueError("responses must contain exactly 10 values.")

    if any(value not in (0, 1) for value in responses):
        raise ValueError("Each response must be 0 or 1.")

    if total_time <= 0:
        raise ValueError("total_time must be positive.")


def build_feature_row(responses: list[int], total_time: float) -> dict[str, int | float]:
    """Compute all derived features from raw answers and time."""
    validate_prediction_inputs(responses, total_time)

    correct_answers = int(sum(responses))
    score = correct_answers
    score_percentage = round((correct_answers / len(responses)) * 100, 2)
    average_time_per_question = round(total_time / len(responses), 2)

    row = {ANSWER_COLUMNS[i]: int(responses[i]) for i in range(len(ANSWER_COLUMNS))}
    row["score"] = score
    row["score_percentage"] = score_percentage
    row["correct_answers"] = correct_answers
    row["average_time_per_question"] = average_time_per_question
    row["temps"] = float(total_time)
    return row


def predict_student_level(
    responses: list[int],
    total_time: float,
    return_probabilities: bool = False,
) -> dict[str, Any]:
    """
    Predict the student's level from QCM responses and total time.

    Parameters
    ----------
    responses : list[int]
        Binary answers for q1 to q10.
    total_time : float
        Total response time in seconds.
    return_probabilities : bool
        If True, also return prediction probabilities.
    """
    feature_row = build_feature_row(responses, total_time)
    X = pd.DataFrame([feature_row], columns=FEATURE_COLUMNS)

    model = load_object(BEST_MODEL_PATH)
    label_encoder = load_object(LABEL_ENCODER_PATH)

    encoded_prediction = int(model.predict(X)[0])
    predicted_label = str(
        label_encoder.inverse_transform(np.array([encoded_prediction]))[0]
    )

    result: dict[str, Any] = {
        "predicted_level": predicted_label,
        "features": feature_row,
    }

    if return_probabilities and hasattr(model, "predict_proba"):
        probabilities = model.predict_proba(X)[0]
        result["probabilities"] = {
            label: float(probability)
            for label, probability in zip(label_encoder.classes_, probabilities)
        }

    return result


def main() -> None:
    print_title("Predictions d'exemple pour la demonstration")

    examples = {
        "Weak student": {
            "responses": [0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
            "total_time": 860.0,
        },
        "Medium student": {
            "responses": [1, 0, 1, 1, 0, 1, 1, 0, 1, 0],
            "total_time": 540.0,
        },
        "Strong student": {
            "responses": [1, 1, 1, 1, 1, 1, 0, 1, 1, 1],
            "total_time": 350.0,
        },
    }

    for label, sample in examples.items():
        result = predict_student_level(
            responses=sample["responses"],
            total_time=sample["total_time"],
            return_probabilities=True,
        )
        print(f"\n{label}")
        print(f"Responses: {sample['responses']}")
        print(f"Total time: {sample['total_time']} seconds")
        print(f"Predicted level: {result['predicted_level']}")
        print(f"Probabilities: {result.get('probabilities', {})}")


if __name__ == "__main__":
    main()
