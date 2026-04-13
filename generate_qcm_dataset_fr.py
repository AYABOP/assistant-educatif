import html
import random
import time
from typing import Dict, List, Optional
from urllib.parse import unquote

import pandas as pd
import requests

try:
    from deep_translator import GoogleTranslator
except ImportError:
    GoogleTranslator = None


API_URL = "https://opentdb.com/api.php"
TOKEN_URL = "https://opentdb.com/api_token.php"
OUTPUT_FILE = "qcm_dataset_1000.csv"

TOTAL_QUESTIONS = 1000
BATCH_SIZE = 50
REQUEST_DELAY_SECONDS = 5.2
TRANSLATION_DELAY_SECONDS = 0.2
TIMEOUT_SECONDS = 30

translator = GoogleTranslator(source="en", target="fr") if GoogleTranslator else None


def clean_text(text: str) -> str:
    """
    Decode HTML entities and remove extra spaces.
    """
    if not text:
        return ""
    return html.unescape(unquote(text)).strip()


def translate_to_french(text: str) -> str:
    """
    Translate a text from English to French.
    If translation is unavailable or fails, return the original text.
    """
    text = clean_text(text)
    if not text:
        return text

    if translator is None:
        return text

    try:
        translated = translator.translate(text)
        time.sleep(TRANSLATION_DELAY_SECONDS)
        return translated.strip()
    except Exception:
        return text


def get_session_token() -> Optional[str]:
    """
    Retrieve a session token from Open Trivia DB.
    """
    try:
        response = requests.get(
            TOKEN_URL,
            params={"command": "request"},
            timeout=TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        payload = response.json()

        if payload.get("response_code") == 0:
            return payload.get("token")
    except requests.RequestException as exc:
        print(f"[WARN] Impossible d'obtenir un token: {exc}")

    return None


def reset_session_token(token: str) -> None:
    """
    Reset a token when it is exhausted.
    """
    try:
        response = requests.get(
            TOKEN_URL,
            params={"command": "reset", "token": token},
            timeout=TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        print("[INFO] Token reinitialise.")
    except requests.RequestException as exc:
        print(f"[WARN] Echec de reinitialisation du token: {exc}")


def fetch_data(amount: int = 50, token: Optional[str] = None) -> List[Dict]:
    """
    Fetch one batch of multiple-choice questions from OpenTDB.
    """
    params = {
        "amount": min(amount, 50),
        "type": "multiple",
        "encode": "url3986",
    }

    if token:
        params["token"] = token

    response = requests.get(API_URL, params=params, timeout=TIMEOUT_SECONDS)
    response.raise_for_status()
    payload = response.json()

    response_code = payload.get("response_code", -1)

    if response_code == 0:
        return payload.get("results", [])

    if response_code == 4:
        raise RuntimeError("TOKEN_EMPTY")

    if response_code == 5:
        raise RuntimeError("RATE_LIMIT")

    if response_code == 1:
        print("[WARN] Plus de resultats pour cette requete.")
        return []

    raise RuntimeError(f"Erreur API, response_code={response_code}")


def process_question(item: Dict) -> Optional[Dict]:
    """
    Convert one API question into the target QCM row format.
    """
    try:
        question_en = clean_text(item["question"])
        correct_en = clean_text(item["correct_answer"])
        incorrect_en = [clean_text(ans) for ans in item["incorrect_answers"]]

        question = translate_to_french(question_en)
        correct = translate_to_french(correct_en)
        incorrect = [translate_to_french(ans) for ans in incorrect_en]

        choices = incorrect + [correct]
        random.shuffle(choices)

        labels = ["A", "B", "C", "D"]
        choice_map = {label: choice for label, choice in zip(labels, choices)}

        correct_label = None
        for label, value in choice_map.items():
            if value == correct:
                correct_label = label
                break

        if correct_label is None:
            return None

        return {
            "question": question,
            "choice_A": choice_map["A"],
            "choice_B": choice_map["B"],
            "choice_C": choice_map["C"],
            "choice_D": choice_map["D"],
            "correct_answer": correct_label,
            "difficulty": clean_text(item.get("difficulty", "")),
            "category": translate_to_french(clean_text(item.get("category", ""))),
        }
    except KeyError:
        return None


def process_data(raw_items: List[Dict]) -> List[Dict]:
    """
    Process a full batch into clean QCM rows.
    """
    processed_rows: List[Dict] = []

    for item in raw_items:
        row = process_question(item)
        if row is not None:
            processed_rows.append(row)

    return processed_rows


def remove_duplicates(rows: List[Dict]) -> List[Dict]:
    """
    Remove duplicate questions based on the question text.
    """
    seen = set()
    unique_rows = []

    for row in rows:
        key = row["question"].strip().lower()
        if key not in seen:
            seen.add(key)
            unique_rows.append(row)

    return unique_rows


def save_csv(rows: List[Dict], filename: str) -> None:
    """
    Save dataset rows to CSV.
    """
    df = pd.DataFrame(rows)
    df.to_csv(filename, index=False, encoding="utf-8-sig")
    print(f"[INFO] Dataset sauvegarde: {filename} ({len(df)} lignes)")


def build_dataset(total_questions: int = 1000, batch_size: int = 50) -> List[Dict]:
    """
    Main collection loop to gather at least total_questions unique QCMs.
    """
    token = get_session_token()
    collected_rows: List[Dict] = []
    attempt = 0

    while len(collected_rows) < total_questions:
        attempt += 1
        remaining = total_questions - len(collected_rows)
        amount = min(batch_size, remaining)

        print(f"[INFO] Requete #{attempt} | Restant: {remaining} | Demande: {amount}")

        try:
            raw_items = fetch_data(amount=amount, token=token)
        except RuntimeError as exc:
            message = str(exc)

            if message == "TOKEN_EMPTY" and token:
                print("[INFO] Token epuise, reinitialisation...")
                reset_session_token(token)
                time.sleep(REQUEST_DELAY_SECONDS)
                continue

            if message == "RATE_LIMIT":
                print("[WARN] Limite atteinte, attente...")
                time.sleep(REQUEST_DELAY_SECONDS)
                continue

            print(f"[WARN] Erreur API: {message}")
            time.sleep(REQUEST_DELAY_SECONDS)
            continue
        except requests.RequestException as exc:
            print(f"[WARN] Erreur reseau: {exc}")
            time.sleep(REQUEST_DELAY_SECONDS)
            continue

        if not raw_items:
            print("[WARN] Aucun resultat recu. Arret.")
            break

        batch_rows = process_data(raw_items)
        collected_rows.extend(batch_rows)
        collected_rows = remove_duplicates(collected_rows)

        print(f"[INFO] Questions uniques collectees: {len(collected_rows)}/{total_questions}")

        if len(collected_rows) >= total_questions:
            break

        time.sleep(REQUEST_DELAY_SECONDS)

    return collected_rows[:total_questions]


def main() -> None:
    """
    Generate and save the final French QCM dataset.
    """
    print("[INFO] Debut de generation du dataset...")
    if translator is None:
        print("[WARN] Aucun module de traduction compatible n'est installe. Les questions resteront en anglais.")
    rows = build_dataset(total_questions=TOTAL_QUESTIONS, batch_size=BATCH_SIZE)
    save_csv(rows, OUTPUT_FILE)
    print("[INFO] Termine.")


if __name__ == "__main__":
    main()
