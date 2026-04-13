from __future__ import annotations

import matplotlib.pyplot as plt
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split

from preprocess import FEATURE_COLUMNS, prepare_features_and_target
from utils import (
    BEST_MODEL_PATH,
    DATASET_PATH,
    FIGURES_DIR,
    LABEL_ENCODER_PATH,
    METRICS_SUMMARY_PATH,
    load_dataset,
    load_object,
    print_path,
    print_title,
    write_text_report,
)


def plot_class_distribution(df: pd.DataFrame) -> None:
    """Save the distribution of classes as a bar chart."""
    counts = df["niveau"].value_counts().sort_index()
    plt.figure(figsize=(8, 5))
    counts.plot(kind="bar", color=["#9b8cff", "#6d5efc", "#4636c7"])
    plt.title("Repartition des etudiants par niveau")
    plt.xlabel("Niveau")
    plt.ylabel("Nombre d'etudiants")
    plt.xticks(rotation=0)
    plt.tight_layout()
    output_path = FIGURES_DIR / "class_distribution.png"
    plt.savefig(output_path, dpi=150)
    plt.close()
    print_path("Graphique repartition des niveaux", output_path)


def plot_feature_importance(model) -> None:
    """Save feature importance if the model supports it."""
    if not hasattr(model, "feature_importances_"):
        print("Le modele selectionne ne fournit pas d'importance des variables.")
        return

    importance_df = pd.DataFrame(
        {
            "variable": FEATURE_COLUMNS,
            "importance": model.feature_importances_,
        }
    ).sort_values(by="importance", ascending=True)

    plt.figure(figsize=(10, 6))
    plt.barh(importance_df["variable"], importance_df["importance"], color="#6d5efc")
    plt.title("Importance des variables")
    plt.xlabel("Importance")
    plt.ylabel("Variables")
    plt.tight_layout()
    output_path = FIGURES_DIR / "feature_importance.png"
    plt.savefig(output_path, dpi=150)
    plt.close()
    print_path("Graphique importance des variables", output_path)


def plot_confusion_matrix(cm: pd.DataFrame, classes: list[str]) -> None:
    """Save a simple confusion matrix heatmap."""
    fig, ax = plt.subplots(figsize=(6, 5))
    cax = ax.imshow(cm, cmap="Purples")
    fig.colorbar(cax)

    ax.set_xticks(range(len(classes)))
    ax.set_yticks(range(len(classes)))
    ax.set_xticklabels(classes)
    ax.set_yticklabels(classes)
    ax.set_xlabel("Prediction")
    ax.set_ylabel("Valeur reelle")
    ax.set_title("Matrice de confusion")

    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            ax.text(j, i, cm[i, j], ha="center", va="center", color="black")

    plt.tight_layout()
    output_path = FIGURES_DIR / "confusion_matrix.png"
    plt.savefig(output_path, dpi=150)
    plt.close()
    print_path("Graphique matrice de confusion", output_path)


def main() -> None:
    print_title("Evaluation detaillee du modele")

    df = load_dataset(DATASET_PATH)
    model = load_object(BEST_MODEL_PATH)
    label_encoder = load_object(LABEL_ENCODER_PATH)

    X, y = prepare_features_and_target(df)
    y_encoded = label_encoder.transform(y)

    _, X_test, _, y_test = train_test_split(
        X,
        y_encoded,
        test_size=0.2,
        random_state=42,
        stratify=y_encoded,
    )

    y_pred = model.predict(X_test)

    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred, average="weighted")
    recall = recall_score(y_test, y_pred, average="weighted")
    f1 = f1_score(y_test, y_pred, average="weighted")
    cm = confusion_matrix(y_test, y_pred)
    report = classification_report(
        y_test,
        y_pred,
        target_names=label_encoder.classes_,
    )

    print(f"Accuracy : {accuracy:.4f}")
    print(f"Precision: {precision:.4f}")
    print(f"Recall   : {recall:.4f}")
    print(f"F1-score : {f1:.4f}")
    print("\nMatrice de confusion:")
    print(cm)
    print("\nClassification report:")
    print(report)

    summary_lines = [
        "Evaluation detaillee du meilleur modele",
        "",
        f"Accuracy : {accuracy:.4f}",
        f"Precision: {precision:.4f}",
        f"Recall   : {recall:.4f}",
        f"F1-score : {f1:.4f}",
        "",
        "Matrice de confusion:",
        str(cm),
        "",
        "Classification report:",
        report,
    ]
    write_text_report(METRICS_SUMMARY_PATH, "\n".join(summary_lines))

    plot_class_distribution(df)
    plot_feature_importance(model)
    plot_confusion_matrix(cm, list(label_encoder.classes_))


if __name__ == "__main__":
    main()
