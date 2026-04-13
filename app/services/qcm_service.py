from __future__ import annotations

import csv
import random
from dataclasses import dataclass
from pathlib import Path

from sklearn.ensemble import RandomForestClassifier


@dataclass(slots=True)
class StoredQuestion:
    question_id: int
    question: str
    choice_a: str
    choice_b: str
    choice_c: str
    choice_d: str
    correct_answer: str
    difficulty: str
    category: str


class QcmService:
    def __init__(self, dataset_path: Path | None = None) -> None:
        self.dataset_path = dataset_path or Path(__file__).resolve().parents[2] / "qcm_dataset_1000.csv"
        self._questions: list[StoredQuestion] = []
        self._question_by_id: dict[int, StoredQuestion] = {}
        self._classifier: RandomForestClassifier | None = None
        self._label_order = ["recall", "understanding", "application", "analysis"]

    def load(self) -> None:
        if not self.dataset_path.exists():
            raise FileNotFoundError(
                f"QCM dataset not found at {self.dataset_path}. Generate qcm_dataset_1000.csv first."
            )

        with self.dataset_path.open("r", encoding="utf-8-sig", newline="") as handle:
            reader = csv.DictReader(handle)
            questions: list[StoredQuestion] = []

            for index, row in enumerate(reader, start=1):
                question = StoredQuestion(
                    question_id=index,
                    question=(row.get("question") or "").strip(),
                    choice_a=(row.get("choice_A") or "").strip(),
                    choice_b=(row.get("choice_B") or "").strip(),
                    choice_c=(row.get("choice_C") or "").strip(),
                    choice_d=(row.get("choice_D") or "").strip(),
                    correct_answer=(row.get("correct_answer") or "A").strip().upper(),
                    difficulty=(row.get("difficulty") or "medium").strip().lower(),
                    category=(row.get("category") or "Culture generale").strip(),
                )
                if not question.question:
                    continue
                questions.append(question)

        self._questions = questions
        self._question_by_id = {question.question_id: question for question in questions}
        self._train_level_model()

    def get_quiz(self, count: int = 10) -> list[StoredQuestion]:
        self._ensure_loaded()
        desired = max(1, min(count, len(self._questions)))
        return random.sample(self._questions, desired)

    def evaluate_quiz(self, answers: list[dict[str, str]], total_time: float) -> dict:
        self._ensure_loaded()

        answered_questions: list[StoredQuestion] = []
        correct_answers = 0
        weighted_correct = 0.0
        weighted_total = 0.0
        hard_questions_correct = 0
        hard_questions_total = 0
        medium_questions_correct = 0
        medium_questions_total = 0
        easy_questions_correct = 0
        easy_questions_total = 0
        strengths: list[str] = []
        focus_points: list[str] = []
        category_stats: dict[str, dict[str, int]] = {}

        for answer in answers:
            question_id = int(answer["question_id"])
            selected_answer = answer["selected_answer"].strip().upper()
            question = self._question_by_id.get(question_id)
            if question is None:
                continue

            answered_questions.append(question)

            difficulty_weight = self._difficulty_weight(question.difficulty)
            weighted_total += difficulty_weight

            stats = category_stats.setdefault(question.category, {"correct": 0, "total": 0})
            stats["total"] += 1

            is_correct = selected_answer == question.correct_answer
            if is_correct:
                correct_answers += 1
                weighted_correct += difficulty_weight
                stats["correct"] += 1

            if question.difficulty == "hard":
                hard_questions_total += 1
                if is_correct:
                    hard_questions_correct += 1
            elif question.difficulty == "medium":
                medium_questions_total += 1
                if is_correct:
                    medium_questions_correct += 1
            else:
                easy_questions_total += 1
                if is_correct:
                    easy_questions_correct += 1

        total_questions = len(answered_questions)
        if total_questions == 0:
            raise ValueError("No valid question answers were submitted.")

        score_percentage = round((correct_answers / total_questions) * 100, 2)
        average_time = round(total_time / total_questions, 2)
        weighted_score_percentage = round((weighted_correct / weighted_total) * 100, 2) if weighted_total else 0.0
        hard_accuracy = hard_questions_correct / hard_questions_total if hard_questions_total else 0.0
        medium_accuracy = medium_questions_correct / medium_questions_total if medium_questions_total else 0.0
        easy_accuracy = easy_questions_correct / easy_questions_total if easy_questions_total else 0.0
        consistency_index = round(abs(weighted_score_percentage - score_percentage), 2)

        feature_vector = [
            score_percentage,
            weighted_score_percentage,
            average_time,
            hard_accuracy,
            medium_accuracy,
            easy_accuracy,
            total_questions,
            consistency_index,
        ]

        predicted_level, confidence = self._predict_with_model(feature_vector)
        score_label, feedback = self._pedagogical_feedback(
            predicted_level=predicted_level,
            score_percentage=score_percentage,
            weighted_score_percentage=weighted_score_percentage,
        )

        ranked_categories = sorted(
            category_stats.items(),
            key=lambda item: (
                (item[1]["correct"] / item[1]["total"]) if item[1]["total"] else 0,
                item[1]["total"],
            ),
            reverse=True,
        )

        for category, stats in ranked_categories[:2]:
            strengths.append(f"{category}: {stats['correct']}/{stats['total']} bonnes reponses.")

        weaker_categories = sorted(
            category_stats.items(),
            key=lambda item: (
                (item[1]["correct"] / item[1]["total"]) if item[1]["total"] else 0,
                item[1]["total"],
            ),
        )
        for category, stats in weaker_categories[:2]:
            if stats["correct"] < stats["total"]:
                focus_points.append(
                    f"{category}: revoir les questions de cette categorie pour gagner en precision."
                )

        if not focus_points:
            focus_points.append(
                "Continuez a vous entrainer sur des questions plus variees pour consolider votre niveau."
            )

        return {
            "predicted_level": predicted_level,
            "confidence": confidence,
            "score_label": score_label,
            "feedback": feedback,
            "strengths": strengths,
            "focus_points": focus_points,
            "features": {
                "score": correct_answers,
                "total_questions": total_questions,
                "score_percentage": score_percentage,
                "correct_answers": correct_answers,
                "average_time_per_question": average_time,
                "weighted_score_percentage": weighted_score_percentage,
                "hard_questions_correct": hard_questions_correct,
            },
        }

    def _ensure_loaded(self) -> None:
        if not self._questions:
            self.load()

    @staticmethod
    def _difficulty_weight(difficulty: str) -> float:
        mapping = {
            "easy": 1.0,
            "medium": 1.35,
            "hard": 1.75,
        }
        return mapping.get(difficulty, 1.2)

    def _train_level_model(self) -> None:
        random.seed(42)
        training_examples: list[list[float]] = []
        labels: list[str] = []

        profiles = {
            "recall": {
                "accuracy_range": (0.18, 0.45),
                "hard_bias": 0.30,
                "medium_bias": 0.55,
                "easy_bias": 0.80,
                "time_range": (18.0, 42.0),
            },
            "understanding": {
                "accuracy_range": (0.42, 0.66),
                "hard_bias": 0.45,
                "medium_bias": 0.68,
                "easy_bias": 0.88,
                "time_range": (14.0, 32.0),
            },
            "application": {
                "accuracy_range": (0.63, 0.82),
                "hard_bias": 0.62,
                "medium_bias": 0.80,
                "easy_bias": 0.93,
                "time_range": (10.0, 24.0),
            },
            "analysis": {
                "accuracy_range": (0.80, 0.97),
                "hard_bias": 0.78,
                "medium_bias": 0.90,
                "easy_bias": 0.97,
                "time_range": (8.0, 22.0),
            },
        }

        for label, profile in profiles.items():
            for _ in range(700):
                sample_size = random.randint(8, 15)
                quiz = random.sample(self._questions, min(sample_size, len(self._questions)))
                total_questions = len(quiz)

                correct_answers = 0
                weighted_correct = 0.0
                weighted_total = 0.0
                hard_total = hard_correct = 0
                medium_total = medium_correct = 0
                easy_total = easy_correct = 0

                for question in quiz:
                    weight = self._difficulty_weight(question.difficulty)
                    weighted_total += weight

                    if question.difficulty == "hard":
                        hard_total += 1
                        accuracy = profile["hard_bias"]
                    elif question.difficulty == "medium":
                        medium_total += 1
                        accuracy = profile["medium_bias"]
                    else:
                        easy_total += 1
                        accuracy = profile["easy_bias"]

                    jitter = random.uniform(-0.10, 0.10)
                    probability = min(max(accuracy + jitter, 0.05), 0.99)
                    is_correct = random.random() < probability

                    if is_correct:
                        correct_answers += 1
                        weighted_correct += weight
                        if question.difficulty == "hard":
                            hard_correct += 1
                        elif question.difficulty == "medium":
                            medium_correct += 1
                        else:
                            easy_correct += 1

                score_percentage = (correct_answers / total_questions) * 100 if total_questions else 0.0
                weighted_score = (weighted_correct / weighted_total) * 100 if weighted_total else 0.0
                hard_accuracy = hard_correct / hard_total if hard_total else 0.0
                medium_accuracy = medium_correct / medium_total if medium_total else 0.0
                easy_accuracy = easy_correct / easy_total if easy_total else 0.0
                average_time = random.uniform(*profile["time_range"])
                consistency_index = abs(weighted_score - score_percentage)

                training_examples.append(
                    [
                        round(score_percentage, 2),
                        round(weighted_score, 2),
                        round(average_time, 2),
                        round(hard_accuracy, 4),
                        round(medium_accuracy, 4),
                        round(easy_accuracy, 4),
                        float(total_questions),
                        round(consistency_index, 2),
                    ]
                )
                labels.append(label)

        classifier = RandomForestClassifier(
            n_estimators=220,
            max_depth=10,
            min_samples_leaf=3,
            random_state=42,
        )
        classifier.fit(training_examples, labels)
        self._classifier = classifier

    def _predict_with_model(self, feature_vector: list[float]) -> tuple[str, float]:
        if self._classifier is None:
            return self._predict_with_heuristic(feature_vector)

        predicted_level = self._classifier.predict([feature_vector])[0]
        probabilities = self._classifier.predict_proba([feature_vector])[0]
        confidence = max(probabilities)
        return predicted_level, round(float(max(0.55, min(confidence, 0.99))), 4)

    def _predict_with_heuristic(self, feature_vector: list[float]) -> tuple[str, float]:
        (
            score_percentage,
            weighted_score_percentage,
            average_time,
            hard_accuracy,
            _medium_accuracy,
            _easy_accuracy,
            total_questions,
            _consistency_index,
        ) = feature_vector

        if weighted_score_percentage >= 85 and hard_accuracy >= 0.5:
            predicted_level = "analysis"
        elif weighted_score_percentage >= 68:
            predicted_level = "application"
        elif score_percentage >= 50 or average_time <= 18:
            predicted_level = "understanding"
        else:
            predicted_level = "recall"

        consistency_bonus = min(total_questions / 20, 0.2)
        confidence = 0.62 + consistency_bonus
        return predicted_level, round(max(0.5, min(confidence, 0.95)), 4)

    def _pedagogical_feedback(
        self,
        *,
        predicted_level: str,
        score_percentage: float,
        weighted_score_percentage: float,
    ) -> tuple[str, str]:
        if predicted_level == "analysis":
            return (
                "Niveau avance",
                "Le modele classe l'etudiant au niveau analyse : il reussit bien les questions difficiles et garde un score eleve.",
            )
        if predicted_level == "application":
            return (
                "Bonne maitrise",
                "Le modele detecte une bonne capacite a appliquer les connaissances sur plusieurs difficultes.",
            )
        if predicted_level == "understanding":
            return (
                "Base solide",
                "Le modele estime que l'etudiant comprend l'essentiel, mais peut encore gagner en precision et en regularite.",
            )
        if weighted_score_percentage < 35 or score_percentage < 35:
            return (
                "Bases a consolider",
                "Le modele estime que les notions de base doivent encore etre consolidees avant de viser des niveaux plus complexes.",
            )
        return (
            "Bases a consolider",
            "Le modele indique un niveau de rappel : les reponses montrent une reconnaissance partielle des connaissances.",
        )
