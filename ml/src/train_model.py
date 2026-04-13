from __future__ import annotations

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.tree import DecisionTreeClassifier

from preprocess import FEATURE_COLUMNS, prepare_features_and_target
from utils import (
    BEST_MODEL_PATH,
    DATASET_PATH,
    LABEL_ENCODER_PATH,
    METRICS_SUMMARY_PATH,
    MODEL_COMPARISON_PATH,
    MODEL_PATH,
    load_dataset,
    print_path,
    print_title,
    save_object,
    write_text_report,
)


def build_models() -> dict[str, object]:
    """Return the candidate classification models."""
    return {
        "RandomForest": RandomForestClassifier(
            n_estimators=250,
            max_depth=9,
            random_state=42,
        ),
        "DecisionTree": DecisionTreeClassifier(
            max_depth=7,
            random_state=42,
        ),
        "LogisticRegression": LogisticRegression(
            max_iter=1000,
            random_state=42,
        ),
    }


def main() -> None:
    print_title("Comparaison et entrainement des modeles")

    df = load_dataset(DATASET_PATH)
    X, y = prepare_features_and_target(df)

    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y_encoded,
        test_size=0.2,
        random_state=42,
        stratify=y_encoded,
    )

    models = build_models()
    comparison_rows: list[dict[str, float | str]] = []
    trained_models: dict[str, object] = {}

    for model_name, model in models.items():
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)

        comparison_rows.append(
            {
                "model": model_name,
                "accuracy": round(accuracy, 4),
            }
        )
        trained_models[model_name] = model

        print(f"\nModele: {model_name}")
        print(f"Accuracy: {accuracy:.4f}")

    comparison_df = pd.DataFrame(comparison_rows).sort_values(
        by="accuracy", ascending=False
    )
    comparison_df.to_csv(MODEL_COMPARISON_PATH, index=False)

    best_model_name = str(comparison_df.iloc[0]["model"])
    best_model = trained_models[best_model_name]

    y_pred_best = best_model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred_best)
    cm = confusion_matrix(y_test, y_pred_best)
    report = classification_report(
        y_test,
        y_pred_best,
        target_names=label_encoder.classes_,
    )

    print("\nResume de comparaison des modeles:")
    print(comparison_df.to_string(index=False))
    print(f"\nMeilleur modele selectionne: {best_model_name}")
    print(f"Accuracy finale: {accuracy:.4f}")
    print("\nMatrice de confusion:")
    print(cm)
    print("\nClassification report:")
    print(report)

    summary_lines = [
        "Resume des metriques du module ML",
        "",
        f"Meilleur modele: {best_model_name}",
        f"Accuracy: {accuracy:.4f}",
        "",
        "Matrice de confusion:",
        str(cm),
        "",
        "Classification report:",
        report,
    ]
    write_text_report(METRICS_SUMMARY_PATH, "\n".join(summary_lines))

    # Save the preferred final model in two files:
    # - level_model.pkl for compatibility with the first version
    # - best_model.pkl for explicit comparison output
    save_object(best_model, MODEL_PATH)
    save_object(best_model, BEST_MODEL_PATH)
    save_object(label_encoder, LABEL_ENCODER_PATH)

    if hasattr(best_model, "feature_importances_"):
        importance_df = pd.DataFrame(
            {
                "variable": FEATURE_COLUMNS,
                "importance": best_model.feature_importances_,
            }
        ).sort_values(by="importance", ascending=False)
        print("\nImportance des variables:")
        print(importance_df.to_string(index=False))

    print_path("Dataset utilise", DATASET_PATH)
    print_path("Comparaison des modeles", MODEL_COMPARISON_PATH)
    print_path("Resume des metriques", METRICS_SUMMARY_PATH)
    print_path("Modele final", MODEL_PATH)
    print_path("Meilleur modele", BEST_MODEL_PATH)
    print_path("Label encoder", LABEL_ENCODER_PATH)


if __name__ == "__main__":
    main()
