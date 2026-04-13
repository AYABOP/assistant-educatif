from __future__ import annotations

import numpy as np
import pandas as pd

from preprocess import ANSWER_COLUMNS
from utils import DATASET_PATH, ensure_directories, print_path, print_title


def assign_level(score: int, score_percentage: float, average_time: float, temps: float) -> str:
    """
    Assign a level using a realistic but still explainable rule.

    The level depends on:
    - total score
    - percentage score
    - average response time
    - total response time
    """
    performance_index = score_percentage - (average_time / 12.0)

    if score <= 3 or performance_index < 20:
        return "debutant"

    if score >= 8 and average_time <= 45 and temps <= 500:
        return "avance"

    if score >= 7 and performance_index >= 42:
        return "avance"

    return "intermediaire"


def generate_student_profile(rng: np.random.Generator) -> dict[str, float | int | str]:
    """
    Generate one realistic student profile.

    Three hidden profiles are simulated:
    - weak student
    - medium student
    - strong student
    """
    profile = rng.choice(["weak", "medium", "strong"], p=[0.32, 0.43, 0.25])

    if profile == "weak":
        base_probability = rng.uniform(0.18, 0.42)
        base_time = rng.normal(loc=78, scale=12)
    elif profile == "medium":
        base_probability = rng.uniform(0.45, 0.72)
        base_time = rng.normal(loc=55, scale=9)
    else:
        base_probability = rng.uniform(0.74, 0.94)
        base_time = rng.normal(loc=38, scale=7)

    responses = rng.binomial(1, base_probability, size=len(ANSWER_COLUMNS))
    score = int(responses.sum())
    score_percentage = round((score / len(ANSWER_COLUMNS)) * 100, 2)

    # Controlled realism: stronger students often answer faster,
    # but some high-performing students can still take longer if they are careful.
    per_question_noise = rng.normal(loc=0, scale=4)
    average_time = float(np.clip(base_time + (5 - score) * 1.7 + per_question_noise, 18, 120))
    total_time = float(np.clip(average_time * len(ANSWER_COLUMNS) + rng.normal(0, 18), 180, 1400))
    average_time = round(total_time / len(ANSWER_COLUMNS), 2)

    # Small controlled randomness so the dataset is not too perfect.
    if score in (4, 5, 6) and rng.random() < 0.18:
        total_time += rng.uniform(25, 80)
        average_time = round(total_time / len(ANSWER_COLUMNS), 2)

    level = assign_level(
        score=score,
        score_percentage=score_percentage,
        average_time=average_time,
        temps=round(total_time, 2),
    )

    row: dict[str, float | int | str] = {
        ANSWER_COLUMNS[i]: int(responses[i]) for i in range(len(ANSWER_COLUMNS))
    }
    row["score"] = score
    row["score_percentage"] = score_percentage
    row["correct_answers"] = score
    row["average_time_per_question"] = average_time
    row["temps"] = round(total_time, 2)
    row["niveau"] = level
    return row


def generate_dataset(n_samples: int = 1000, random_seed: int = 42) -> pd.DataFrame:
    """Generate the complete synthetic QCM dataset."""
    rng = np.random.default_rng(random_seed)
    rows = [generate_student_profile(rng) for _ in range(n_samples)]
    return pd.DataFrame(rows)


def main() -> None:
    print_title("Generation du dataset QCM ameliore")
    ensure_directories()

    df = generate_dataset()
    df.to_csv(DATASET_PATH, index=False)

    print("Dataset genere avec succes.")
    print(f"Nombre de lignes: {len(df)}")
    print("\nApercu du dataset:")
    print(df.head())
    print("\nRepartition des niveaux:")
    print(df["niveau"].value_counts())
    print_path("Fichier CSV sauvegarde", DATASET_PATH)


if __name__ == "__main__":
    main()
