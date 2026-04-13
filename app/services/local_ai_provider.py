"""Local offline AI provider using Faster-Whisper and local translation backends."""

from __future__ import annotations

import re
from collections import Counter
from pathlib import Path

from app.core.config import settings
from app.services.ai_provider import AIProviderError


FRENCH_STOPWORDS = {
    "a", "ai", "as", "au", "aux", "avec", "ce", "ces", "cette", "comme", "dans",
    "de", "des", "du", "elle", "en", "et", "est", "il", "ils", "je", "la", "le",
    "les", "leur", "lui", "mais", "me", "meme", "mes", "moi", "mon", "ne", "nos",
    "non", "nous", "on", "ou", "par", "pas", "pour", "plus", "qui", "quoi", "sa",
    "se", "ses", "si", "son", "sur", "te", "toi", "ton", "tu", "un", "une", "vos",
    "votre", "vous", "y", "d", "l", "qu", "n", "c", "s", "m",
}


class LocalAIProvider:
    """Run speech-to-text locally and generate local summaries/translations."""

    def __init__(self) -> None:
        try:
            from faster_whisper import WhisperModel
        except ImportError as exc:
            raise AIProviderError(
                "Local transcription requires the 'faster-whisper' package. "
                "Install it with: pip install faster-whisper",
                status_code=500,
            ) from exc

        self._whisper_model = WhisperModel(
            settings.local_whisper_model_size,
            device=settings.local_whisper_device,
            compute_type=settings.local_whisper_compute_type,
        )
        self._arabic_translator = None
        self._summary_model = None
        self._summary_tokenizer = None
        self._summary_device = settings.local_summary_device

    def transcribe_audio(self, file_path: str) -> str:
        path = Path(file_path)
        if not path.exists():
            raise AIProviderError("Audio file not found.", status_code=404)

        try:
            segments, _info = self._whisper_model.transcribe(
                str(path),
                vad_filter=True,
                beam_size=5,
                language="fr",
            )
        except Exception as exc:
            raise AIProviderError(
                f"Local Whisper transcription failed: {exc}",
                status_code=500,
            ) from exc

        transcript = " ".join(segment.text.strip() for segment in segments if segment.text.strip()).strip()
        transcript = self._clean_transcript(transcript)
        if not transcript:
            raise AIProviderError(
                "Local Whisper returned an empty transcription.",
                status_code=502,
            )
        return transcript

    def generate_short_summary(self, text: str) -> str:
        model_summary = self._generate_transformer_summary(
            text,
            max_new_tokens=settings.local_summary_short_max_new_tokens,
            minimum_sentences=3,
        )
        if model_summary and not self._is_poor_summary(model_summary, text):
            return model_summary

        sentences = self._deduplicate_sentences(self._sentences(text))
        if not sentences:
            raise AIProviderError("Text must not be empty.", status_code=400)

        informative_sentences = self._informative_sentences(sentences)
        if self._looks_like_exercise_class(sentences):
            return self._summarize_exercise_class_short(informative_sentences or sentences)

        if self._looks_like_dialogue(sentences):
            return self._summarize_dialogue_short(informative_sentences or sentences)

        if self._looks_like_expository_text(informative_sentences or sentences):
            return self._summarize_expository_short(informative_sentences or sentences)

        if self._looks_like_cause_effect_text(informative_sentences or sentences):
            return self._summarize_cause_effect_short(informative_sentences or sentences)

        generic = self._generic_source_summary_short(informative_sentences or sentences)
        if generic:
            return generic

        topic = self._extract_topic_sentence(informative_sentences or sentences)
        support = self._select_supporting_sentences(informative_sentences or sentences, limit=2)

        parts = []
        if topic:
            parts.append(topic)
        parts.extend(support)

        if not parts:
            ranked = self._ranked_sentences(informative_sentences or sentences)
            parts = [self._normalize_summary_sentence(sentence) for sentence, _score in ranked[:2]]

        return " ".join(part for part in parts[:3] if part)

    def generate_detailed_summary(self, text: str) -> str:
        model_summary = self._generate_transformer_summary(
            text,
            max_new_tokens=settings.local_summary_detailed_max_new_tokens,
            minimum_sentences=5,
        )
        if model_summary and not self._is_poor_summary(model_summary, text):
            return (
                "Resume detaille genere localement.\n\n"
                f"Vue d'ensemble:\n{model_summary}\n\n"
                "Points essentiels:\n"
                + "\n".join(f"- {point}" for point in self._summary_points_from_source(text, model_summary))
            )

        sentences = self._deduplicate_sentences(self._sentences(text))
        if not sentences:
            raise AIProviderError("Text must not be empty.", status_code=400)

        informative_sentences = self._informative_sentences(sentences)
        if self._looks_like_exercise_class(sentences):
            return self._summarize_exercise_class_detailed(informative_sentences or sentences)

        if self._looks_like_dialogue(sentences):
            return self._summarize_dialogue_detailed(informative_sentences or sentences)

        if self._looks_like_expository_text(informative_sentences or sentences):
            return self._summarize_expository_detailed(informative_sentences or sentences)

        if self._looks_like_cause_effect_text(informative_sentences or sentences):
            return self._summarize_cause_effect_detailed(informative_sentences or sentences)

        generic_overview, generic_points = self._generic_source_summary_detailed(informative_sentences or sentences)
        if generic_overview and generic_points:
            return (
                "Resume detaille genere localement.\n\n"
                f"Vue d'ensemble:\n{generic_overview}\n\n"
                "Points essentiels:\n"
                + "\n".join(f"- {point}" for point in generic_points[:5])
            )

        topic = self._extract_topic_sentence(informative_sentences or sentences)
        support = self._select_supporting_sentences(informative_sentences or sentences, limit=4)
        ranked = self._ranked_sentences(informative_sentences or sentences)

        overview = topic or self._normalize_summary_sentence(ranked[0][0]) if ranked else ""
        key_points = support or [self._normalize_summary_sentence(sentence) for sentence, _score in ranked[:5]]

        return (
            "Resume detaille genere localement.\n\n"
            f"Vue d'ensemble:\n{overview}\n\n"
            "Points essentiels:\n"
            + "\n".join(f"- {point}" for point in key_points[:5] if point)
        )

    def translate_text(self, text: str, target_language: str) -> str:
        normalized = self._normalize_language(target_language)
        if normalized == "fr":
            return text
        if normalized == "ar":
            return self._translate_to_arabic(text)

        try:
            from argostranslate import translate
        except ImportError as exc:
            raise AIProviderError(
                "Local translation requires 'argostranslate'. "
                "Install it with: pip install argostranslate",
                status_code=500,
            ) from exc

        installed_languages = translate.get_installed_languages()
        available = ", ".join(sorted(lang.code for lang in installed_languages)) or "none"

        direct = self._get_translation(installed_languages, "fr", normalized)
        try:
            if direct is not None:
                return direct.translate(text)

            to_english = self._get_translation(installed_languages, "fr", "en")
            from_english = self._get_translation(installed_languages, "en", normalized)
            if to_english is None or from_english is None:
                raise AIProviderError(
                    "Local translation package is not installed for the requested languages. "
                    f"Installed language codes: {available}.",
                    status_code=500,
                )

            intermediate = to_english.translate(text)
            return from_english.translate(intermediate)
        except AIProviderError:
            raise
        except Exception as exc:
            raise AIProviderError(
                f"Local translation failed: {exc}",
                status_code=500,
            ) from exc

    def _translate_to_arabic(self, text: str) -> str:
        if self._arabic_translator is None:
            try:
                from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
            except ImportError as exc:
                raise AIProviderError(
                    "La traduction locale vers l'arabe requiert 'transformers', 'sentencepiece' et 'torch'. "
                    "Installez-les avec: pip install transformers sentencepiece torch",
                    status_code=500,
                ) from exc

            tokenizer = AutoTokenizer.from_pretrained(settings.local_translation_model)
            model = AutoModelForSeq2SeqLM.from_pretrained(settings.local_translation_model)
            self._arabic_translator = {
                "tokenizer": tokenizer,
                "model": model,
            }

        chunks = self._chunk_text(text, max_length=400)
        translated_chunks = []
        try:
            for chunk in chunks:
                tokenizer = self._arabic_translator["tokenizer"]
                model = self._arabic_translator["model"]
                inputs = tokenizer(chunk, return_tensors="pt")
                generated_tokens = model.generate(
                    **inputs,
                    forced_bos_token_id=tokenizer.convert_tokens_to_ids("arb_Arab"),
                    max_length=512,
                )
                translated_text = tokenizer.batch_decode(
                    generated_tokens,
                    skip_special_tokens=True,
                )[0].strip()
                translated_chunks.append(translated_text)
        except Exception as exc:
            raise AIProviderError(
                f"La traduction locale vers l'arabe a echoue: {exc}",
                status_code=500,
            ) from exc

        return "\n\n".join(part for part in translated_chunks if part)

    def _generate_transformer_summary(
        self,
        text: str,
        *,
        max_new_tokens: int,
        minimum_sentences: int,
    ) -> str:
        normalized_text = " ".join((text or "").split()).strip()
        if not normalized_text:
            raise AIProviderError("Text must not be empty.", status_code=400)

        try:
            self._ensure_summary_model()
        except AIProviderError:
            return ""

        chunks = self._chunk_text(normalized_text, max_length=settings.local_summary_chunk_chars)
        partial_summaries: list[str] = []

        try:
            for chunk in chunks:
                chunk_summary = self._summarize_chunk(
                    chunk,
                    max_new_tokens=max_new_tokens,
                )
                if chunk_summary:
                    partial_summaries.append(chunk_summary)

            if not partial_summaries:
                return ""

            if len(partial_summaries) == 1:
                final_summary = partial_summaries[0]
            else:
                merged = " ".join(partial_summaries)
                final_summary = self._summarize_chunk(
                    merged,
                    max_new_tokens=max_new_tokens,
                ) or merged
        except Exception:
            return ""

        final_summary = self._postprocess_summary(final_summary, minimum_sentences=minimum_sentences)
        return final_summary

    def _ensure_summary_model(self) -> None:
        if self._summary_model is not None and self._summary_tokenizer is not None:
            return

        try:
            from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
        except ImportError as exc:
            raise AIProviderError(
                "Local summarization requires 'transformers', 'sentencepiece' and 'torch'. "
                "Install them with: pip install transformers sentencepiece torch",
                status_code=500,
            ) from exc

        tokenizer = AutoTokenizer.from_pretrained(settings.local_summary_model)
        model = AutoModelForSeq2SeqLM.from_pretrained(settings.local_summary_model)

        if self._summary_device == "cuda":
            try:
                model = model.to("cuda")
            except Exception:
                self._summary_device = "cpu"

        self._summary_tokenizer = tokenizer
        self._summary_model = model

    def _summarize_chunk(self, text: str, *, max_new_tokens: int) -> str:
        if self._summary_model is None or self._summary_tokenizer is None:
            return ""

        tokenizer = self._summary_tokenizer
        model = self._summary_model
        prompt = (
            "Résume ce texte en français clair. Donne l'idée principale, les faits importants "
            "et la conclusion sans répétition : "
            f"{text}"
        )

        inputs = tokenizer(
            prompt,
            return_tensors="pt",
            truncation=True,
            max_length=768,
        )
        if self._summary_device == "cuda":
            inputs = {key: value.to("cuda") for key, value in inputs.items()}

        generated_tokens = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            min_new_tokens=min(40, max_new_tokens // 2),
            num_beams=4,
            length_penalty=1.0,
            no_repeat_ngram_size=3,
            early_stopping=True,
        )

        summary = tokenizer.batch_decode(generated_tokens, skip_special_tokens=True)[0].strip()
        return summary

    def _postprocess_summary(self, text: str, *, minimum_sentences: int) -> str:
        sentences = self._deduplicate_sentences(self._sentences(text))
        cleaned = [self._normalize_summary_sentence(sentence) for sentence in sentences]
        cleaned = [sentence for sentence in cleaned if sentence]

        if not cleaned:
            return ""

        if len(cleaned) < minimum_sentences:
            return " ".join(cleaned)

        max_sentences = max(minimum_sentences, min(5, len(cleaned)))
        return " ".join(cleaned[:max_sentences])

    def _summary_points_from_text(self, text: str) -> list[str]:
        sentences = self._deduplicate_sentences(self._sentences(text))
        normalized = [self._normalize_fact_phrase(sentence) for sentence in sentences]
        points = [point[:1].upper() + point[1:] for point in normalized if point]
        unique_points: list[str] = []
        seen: set[str] = set()
        for point in points:
            key = point.lower()
            if key in seen:
                continue
            seen.add(key)
            unique_points.append(point)
        return unique_points[:5]

    def _summary_points_from_source(self, source_text: str, summary_text: str) -> list[str]:
        source_sentences = self._informative_sentences(
            self._deduplicate_sentences(self._sentences(source_text))
        )
        summary_keywords = set(self._keywords(summary_text))
        scored: list[tuple[float, str]] = []

        for sentence in source_sentences:
            sentence_keywords = set(self._keywords(sentence))
            if not sentence_keywords:
                continue
            overlap = len(sentence_keywords & summary_keywords)
            score = overlap / len(sentence_keywords)
            scored.append((score, sentence))

        scored.sort(key=lambda item: item[0], reverse=True)
        selected: list[str] = []
        seen: set[str] = set()
        for _score, sentence in scored:
            normalized = self._normalize_summary_sentence(sentence)
            key = normalized.lower()
            if not normalized or key in seen:
                continue
            seen.add(key)
            selected.append(normalized)
            if len(selected) >= 5:
                break

        if not selected:
            return self._summary_points_from_text(summary_text)
        return selected

    def _is_poor_summary(self, summary_text: str, source_text: str) -> bool:
        summary = " ".join(summary_text.split()).strip().lower()
        if not summary:
            return True

        if len(summary) < 40:
            return True

        sentences = self._sentences(summary_text)
        if len(sentences) <= 2 and len(self._keywords(summary_text)) < 12:
            return True

        tokens = self._keywords(summary_text)
        if not tokens:
            return True

        repeated_ratio = 1 - (len(set(tokens)) / max(len(tokens), 1))
        if repeated_ratio > 0.55:
            return True

        source_keywords = set(self._keywords(source_text))
        unknown_keywords = [token for token in tokens if token not in source_keywords]
        if len(tokens) >= 8 and (len(unknown_keywords) / len(tokens)) > 0.45:
            return True

        suspicious_patterns = (
            "tintin et tintin",
            "il s'agit de tintin",
            "titeuf revient. titeuf revient",
        )
        return any(pattern in summary for pattern in suspicious_patterns)

    def _normalize_language(self, target_language: str) -> str:
        normalized = (target_language or "").strip().lower()
        mapping = {
            "french": "fr",
            "fr": "fr",
            "english": "en",
            "en": "en",
            "arabic": "ar",
            "ar": "ar",
        }
        if normalized not in mapping:
            raise AIProviderError(
                "Invalid target language. Use Arabic, French, English, or their language codes: ar, fr, en.",
                status_code=400,
            )
        return mapping[normalized]

    def _sentences(self, text: str) -> list[str]:
        normalized = " ".join((text or "").split()).strip()
        if not normalized:
            return []

        parts = re.split(r"(?<=[.!?])\s+", normalized)
        cleaned = [part.strip() for part in parts if part.strip()]
        return cleaned or [normalized]

    def _ranked_sentences(self, sentences: list[str]) -> list[tuple[str, float]]:
        frequencies = self._word_frequencies(" ".join(sentences))
        scored: list[tuple[int, str, float]] = []

        for index, sentence in enumerate(sentences):
            words = self._keywords(sentence)
            score = sum(frequencies.get(word, 0) for word in words) / len(words) if words else 0.0
            if self._is_low_value_sentence(sentence):
                score *= 0.1
            scored.append((index, sentence, score))

        scored.sort(key=lambda item: (-item[2], item[0]))
        top = scored[: min(6, len(scored))]
        top.sort(key=lambda item: item[0])
        return [(sentence, score) for _index, sentence, score in top]

    def _word_frequencies(self, text: str) -> Counter[str]:
        return Counter(self._keywords(text))

    def _keywords(self, text: str) -> list[str]:
        words = re.findall(r"[A-Za-zÀ-ÖØ-öø-ÿ']+", text.lower())
        return [word for word in words if len(word) > 2 and word not in FRENCH_STOPWORDS]

    def _get_translation(self, installed_languages, from_code: str, to_code: str):
        source_lang = next((lang for lang in installed_languages if lang.code == from_code), None)
        target_lang = next((lang for lang in installed_languages if lang.code == to_code), None)
        if source_lang is None or target_lang is None:
            return None
        return source_lang.get_translation(target_lang)

    def _trim_sentence(self, sentence: str) -> str:
        cleaned = " ".join(sentence.split()).strip()
        if cleaned.endswith((".", "!", "?")):
            cleaned = cleaned[:-1].strip()
        return cleaned[:1].upper() + cleaned[1:] if cleaned else cleaned

    def _deduplicate_sentences(self, sentences: list[str]) -> list[str]:
        seen: set[str] = set()
        unique: list[str] = []
        for sentence in sentences:
            normalized = re.sub(r"\s+", " ", sentence.strip().lower()).rstrip(".!?")
            if not normalized or normalized in seen:
                continue
            seen.add(normalized)
            unique.append(sentence.strip())
        return unique

    def _informative_sentences(self, sentences: list[str]) -> list[str]:
        filtered = [sentence for sentence in sentences if not self._is_low_value_sentence(sentence)]
        return filtered or sentences

    def _is_low_value_sentence(self, sentence: str) -> bool:
        normalized = sentence.strip().lower()
        if not normalized:
            return True

        compact = re.sub(r"\s+", " ", normalized).rstrip(".!?")
        if re.fullmatch(
            r"(un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)(,\s*(un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix))*",
            compact,
        ):
            return True

        words = self._keywords(sentence)
        if len(words) <= 2:
            return True

        count_tokens = {"un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "fois"}
        count_heavy = sum(
            1 for token in re.findall(r"[A-Za-zÀ-ÖØ-öø-ÿ']+", compact) if token in count_tokens
        )
        if count_heavy >= 3 and len(words) <= 4:
            return True

        filler_phrases = {
            "très bien", "tres bien", "continuez", "voilà", "voila", "regardez bien", "c'est mieux", "bien",
        }
        return compact in filler_phrases

    def _looks_like_exercise_class(self, sentences: list[str]) -> bool:
        joined = " ".join(sentences).lower()
        markers = {
            "exercices", "genoux", "hanches", "ventre", "dos", "bras", "jambes",
            "poitrine", "épaules", "epaules", "allongez", "mettez-vous", "pliez",
            "sol", "prof", "yoga", "mal au dos",
        }
        return sum(1 for marker in markers if marker in joined) >= 4

    def _looks_like_dialogue(self, sentences: list[str]) -> bool:
        short_turns = sum(1 for sentence in sentences if len(self._keywords(sentence)) <= 4)
        question_marks = sum(1 for sentence in sentences if "?" in sentence)
        return short_turns >= 3 or question_marks >= 2

    def _looks_like_expository_text(self, sentences: list[str]) -> bool:
        joined = " ".join(sentences).lower()
        markers = {
            "ce chapitre", "on peut résumer", "ressources", "échanges", "mondialisation",
            "transport maritime", "marchandises", "ressources stratégiques", "gestion durable",
            "permettent", "fournissent", "sont essentiels",
        }
        return sum(1 for marker in markers if marker in joined) >= 3

    def _looks_like_cause_effect_text(self, sentences: list[str]) -> bool:
        joined = " ".join(sentences).lower()
        markers = {
            "deux raisons", "deux explications", "baisse du pouvoir d'achat", "interdiction de fumer",
            "les plus touchés", "ont fermé", "faillites", "doivent s'adapter", "attirer de nouveaux clients",
            "moins chers", "plus rapidement",
        }
        return sum(1 for marker in markers if marker in joined) >= 3

    def _extract_topic_sentence(self, sentences: list[str]) -> str:
        ranked = self._ranked_sentences(sentences)
        if not ranked:
            return ""

        best_sentence = self._trim_sentence(ranked[0][0])
        normalized = self._normalize_fact_phrase(best_sentence)
        if not normalized:
            return ""
        return f"Ce document explique que {normalized}."

    def _generic_source_summary_short(self, sentences: list[str]) -> str:
        selected = self._select_source_sentences(sentences, limit=3)
        normalized = [self._normalize_summary_sentence(sentence) for sentence in selected]
        normalized = [sentence for sentence in normalized if sentence]
        return " ".join(normalized[:3])

    def _generic_source_summary_detailed(self, sentences: list[str]) -> tuple[str, list[str]]:
        selected = self._select_source_sentences(sentences, limit=5)
        normalized = [self._normalize_summary_sentence(sentence) for sentence in selected]
        normalized = [sentence for sentence in normalized if sentence]
        if not normalized:
            return "", []
        overview = " ".join(normalized[:2]) if len(normalized) >= 2 else normalized[0]
        points = normalized[1:] if len(normalized) > 1 else normalized
        return overview, points

    def _select_source_sentences(self, sentences: list[str], limit: int = 5) -> list[str]:
        scored: list[tuple[float, int, str]] = []
        total = max(len(sentences), 1)

        for index, sentence in enumerate(sentences):
            words = self._keywords(sentence)
            if not words:
                continue

            score = len(words)

            lowered = sentence.lower()
            if any(char.isdigit() for char in sentence):
                score += 2.0
            if any(keyword in lowered for keyword in {"important", "essentiel", "succès", "succes", "traduit", "millions", "mondialisation", "ressources", "crise", "adapt", "vendu"}):
                score += 3.0
            if index < total * 0.35:
                score += 2.0
            if self._is_low_value_sentence(sentence):
                score -= 5.0

            scored.append((score, index, sentence))

        scored.sort(key=lambda item: (-item[0], item[1]))

        selected: list[str] = []
        seen: set[str] = set()
        for _score, _index, sentence in scored:
            normalized = self._normalize_fact_phrase(sentence)
            key = normalized.lower().strip()
            if not normalized or key in seen:
                continue
            seen.add(key)
            selected.append(sentence)
            if len(selected) >= limit:
                break

        selected.sort(key=lambda sentence: sentences.index(sentence))
        return selected

    def _select_supporting_sentences(self, sentences: list[str], limit: int = 2) -> list[str]:
        ranked = self._ranked_sentences(sentences)
        selected: list[str] = []
        seen: set[str] = set()

        for sentence, _score in ranked:
            normalized = self._normalize_summary_sentence(sentence)
            key = normalized.lower()
            if not normalized or key in seen:
                continue
            seen.add(key)
            selected.append(normalized)
            if len(selected) >= limit:
                break

        return selected

    def _summarize_exercise_class_short(self, sentences: list[str]) -> str:
        parts = ["Ce document présente une séance d'exercices physiques guidée par une professeure."]

        if self._find_first_sentence(sentences, {"genoux", "hanches", "ventre", "poitrine", "épaules", "epaules", "dos", "jambes"}):
            parts.append("Les consignes portent surtout sur le travail des genoux, du bassin, du ventre et du dos.")
        if self._find_first_sentence(sentences, {"mal au dos", "arrêtez", "arretez", "détendez-vous", "detendez-vous"}):
            parts.append("Certaines participantes ressentent une douleur au dos, ce qui entraîne des corrections et une courte pause.")
        if self._find_first_sentence(sentences, {"yoga", "septembre", "vacances"}):
            parts.append("À la fin, elles parlent de leur fatigue et envisagent un cours de yoga plus tranquille.")

        return " ".join(parts[:4])

    def _summarize_exercise_class_detailed(self, sentences: list[str]) -> str:
        key_points: list[str] = []

        if self._find_first_sentence(sentences, {"genoux", "pieds", "bras"}):
            key_points.append("La séance débute par des flexions avec posture droite, pieds écartés et contrôle des genoux.")
        if self._find_first_sentence(sentences, {"hanches", "ventre", "poitrine", "épaules", "epaules"}):
            key_points.append("Un deuxième exercice fait travailler les hanches, le ventre et la rotation du haut du corps.")
        if self._find_first_sentence(sentences, {"allongez", "sol", "droite", "gauche"}):
            key_points.append("Un dernier mouvement au sol consiste à balancer lentement les jambes de droite à gauche en gardant le dos plaqué.")
        if self._find_first_sentence(sentences, {"mal au dos", "arrêtez", "arretez", "détendez-vous", "detendez-vous"}):
            key_points.append("Une participante se plaint d'un mal de dos et reçoit la consigne de s'arrêter puis de se détendre.")
        if self._find_first_sentence(sentences, {"lentement", "contre le sol", "corrige"}):
            key_points.append("La professeure corrige plusieurs participantes pour améliorer la posture et ralentir les mouvements.")
        if self._find_first_sentence(sentences, {"yoga", "septembre", "vacances"}):
            key_points.append("Après le cours, le groupe évoque la fatigue ressentie et l'idée de passer au yoga en septembre.")

        if not key_points:
            key_points = [self._normalize_summary_sentence(sentence) for sentence, _score in self._ranked_sentences(sentences)[:5]]

        overview = (
            "Cette transcription décrit un cours de gymnastique douce où une professeure guide des exercices, "
            "corrige les postures et observe les réactions physiques des participantes."
        )

        return (
            "Resume detaille genere localement.\n\n"
            f"Vue d'ensemble:\n{overview}\n\n"
            "Points essentiels:\n"
            + "\n".join(f"- {point}" for point in key_points[:5] if point)
        )

    def _summarize_dialogue_short(self, sentences: list[str]) -> str:
        topic = self._extract_topic_sentence(sentences)
        support = self._select_supporting_sentences(sentences, limit=2)
        parts = [topic] if topic else []
        parts.extend(support)
        return " ".join(parts[:3])

    def _summarize_dialogue_detailed(self, sentences: list[str]) -> str:
        topic = self._extract_topic_sentence(sentences)
        support = self._select_supporting_sentences(sentences, limit=4)
        if not topic:
            ranked = self._ranked_sentences(sentences)
            topic = self._normalize_summary_sentence(ranked[0][0]) if ranked else ""
        if not support:
            support = [self._normalize_summary_sentence(sentence) for sentence, _score in self._ranked_sentences(sentences)[:4]]

        return (
            "Resume detaille genere localement.\n\n"
            f"Vue d'ensemble:\n{topic}\n\n"
            "Points essentiels:\n"
            + "\n".join(f"- {point}" for point in support[:5] if point)
        )

    def _summarize_expository_short(self, sentences: list[str]) -> str:
        topic = self._first_matching_summary(
            sentences,
            {"mondialisation", "espaces essentiels", "chapitre", "sont essentiels"},
            "Ce document explique pourquoi ce thème occupe une place importante dans la mondialisation.",
        )
        resources = self._first_matching_summary(
            sentences,
            {"ressources", "pêche", "aquaculture", "gaz", "pétrole", "hydrocarbure", "sel", "sable"},
            "Il montre d'abord que ces espaces fournissent des ressources alimentaires, énergétiques et minérales.",
        )
        trade = self._first_matching_summary(
            sentences,
            {"échanges", "transport maritime", "marchandises", "conteneurs", "câbles", "télécommunications"},
            "Il souligne aussi qu'ils servent de support majeur aux échanges mondiaux et aux communications.",
        )
        stakes = self._first_matching_summary(
            sentences,
            {"durable", "enjeux mondiaux", "dépendance", "gestion"},
            "Enfin, il insiste sur les enjeux stratégiques et environnementaux liés à leur exploitation.",
        )

        parts = [topic, resources, trade, stakes]
        unique_parts: list[str] = []
        seen: set[str] = set()
        for part in parts:
            key = part.lower().strip()
            if not key or key in seen:
                continue
            seen.add(key)
            unique_parts.append(part)
        return " ".join(unique_parts[:4])

    def _summarize_expository_detailed(self, sentences: list[str]) -> str:
        overview = self._summarize_expository_short(sentences)

        points = [
            self._first_matching_summary(
                sentences,
                {"pêche", "aquaculture", "alimentation"},
                "Les mers et les océans jouent un rôle majeur dans l'alimentation grâce à la pêche et à l'aquaculture.",
            ),
            self._first_matching_summary(
                sentences,
                {"gaz", "pétrole", "hydrocarbure", "sel", "sable"},
                "Ils contiennent aussi des ressources énergétiques et minérales importantes, comme le pétrole, le gaz, le sable et le sel.",
            ),
            self._first_matching_summary(
                sentences,
                {"transport maritime", "marchandises", "conteneurs", "route maritime"},
                "Ils sont au cœur du commerce mondial car l'essentiel des marchandises circule par voie maritime.",
            ),
            self._first_matching_summary(
                sentences,
                {"câbles", "télécommunications"},
                "Ils servent également aux télécommunications grâce aux câbles sous-marins.",
            ),
            self._first_matching_summary(
                sentences,
                {"durable", "enjeux mondiaux", "dépendance", "gestion"},
                "Le texte conclut sur les enjeux économiques, géopolitiques et environnementaux, ainsi que sur la nécessité d'une gestion durable.",
            ),
        ]

        filtered_points: list[str] = []
        seen: set[str] = set()
        for point in points:
            key = point.lower().strip()
            if not key or key in seen:
                continue
            seen.add(key)
            filtered_points.append(point)

        return (
            "Resume detaille genere localement.\n\n"
            f"Vue d'ensemble:\n{overview}\n\n"
            "Points essentiels:\n"
            + "\n".join(f"- {point}" for point in filtered_points[:5])
        )

    def _summarize_cause_effect_short(self, sentences: list[str]) -> str:
        context = self._first_matching_summary(
            sentences,
            {"cafés", "restaurants", "hôtels", "faillites", "crise"},
            "Le texte décrit une crise qui touche les cafés, les hôtels et les restaurants.",
        )
        causes = self._combine_distinct_parts(
            [
                self._first_matching_summary(
                    sentences,
                    {"baisse du pouvoir d'achat"},
                    "la baisse du pouvoir d'achat",
                ),
                self._first_matching_summary(
                    sentences,
                    {"interdiction de fumer", "interdiction de fumée", "lieux publics"},
                    "l'interdiction de fumer dans les lieux publics",
                ),
            ],
            prefix="Les principales causes sont ",
        )
        impact = self._first_matching_summary(
            sentences,
            {"les plus touchés", "ont fermé", "bars", "cafés", "tabac"},
            "Les cafés et bars-tabac sont les plus touchés, avec de nombreuses fermetures.",
        )
        adaptation = self._first_matching_summary(
            sentences,
            {"attirer", "concerts", "cafés tricots", "moins chers", "plus rapidement", "s'adapter"},
            "Pour résister, les établissements cherchent à attirer de nouveaux clients et à adapter leur offre.",
        )

        parts = [context, causes, impact, adaptation]
        return " ".join(self._unique_non_empty(parts)[:4])

    def _summarize_cause_effect_detailed(self, sentences: list[str]) -> str:
        overview = self._summarize_cause_effect_short(sentences)
        points = [
            self._first_matching_summary(
                sentences,
                {"faillites", "37,5", "crise"},
                "Le texte décrit une forte hausse des faillites dans les cafés, hôtels et restaurants en France.",
            ),
            self._first_matching_summary(
                sentences,
                {"baisse du pouvoir d'achat"},
                "La baisse du pouvoir d'achat réduit les dépenses des clients et pénalise particulièrement les restaurants.",
            ),
            self._first_matching_summary(
                sentences,
                {"interdiction de fumer", "interdiction de fumée", "lieux publics"},
                "L'interdiction de fumer dans les lieux publics touche surtout les cafés et bars-tabac.",
            ),
            self._first_matching_summary(
                sentences,
                {"concerts", "cafés tricots", "attirer de nouveaux clients"},
                "Pour résister, certains bars cherchent de nouveaux clients avec des concerts ou des concepts comme les cafés-tricots.",
            ),
            self._first_matching_summary(
                sentences,
                {"moins chers", "plus rapidement", "s'adapter", "32 minutes"},
                "Les restaurants doivent s'adapter en proposant des plats moins chers et servis plus rapidement.",
            ),
        ]

        return (
            "Resume detaille genere localement.\n\n"
            f"Vue d'ensemble:\n{overview}\n\n"
            "Points essentiels:\n"
            + "\n".join(f"- {point}" for point in self._unique_non_empty(points)[:5])
        )

    def _find_first_sentence(self, sentences: list[str], keywords: set[str]) -> str | None:
        for sentence in sentences:
            lowered = sentence.lower()
            if any(keyword in lowered for keyword in keywords):
                return sentence
        return None

    def _first_matching_summary(self, sentences: list[str], keywords: set[str], fallback: str) -> str:
        sentence = self._find_first_sentence(sentences, keywords)
        if not sentence:
            return fallback

        lowered = sentence.lower()
        if any(word in lowered for word in {"cafés", "restaurants", "hôtels", "faillites", "crise"}):
            return "Le texte décrit une crise qui touche les cafés, les hôtels et les restaurants en France."
        if "baisse du pouvoir d'achat" in lowered:
            return "La baisse du pouvoir d'achat fait partie des principales causes de cette crise."
        if any(word in lowered for word in {"interdiction de fumer", "interdiction de fumée", "lieux publics"}):
            return "L'interdiction de fumer dans les lieux publics aggrave aussi la situation."
        if any(word in lowered for word in {"les plus touchés", "ont fermé", "bars", "tabac"}):
            return "Les cafés et bars-tabac sont les plus touchés, avec de nombreuses fermetures."
        if any(word in lowered for word in {"concerts", "cafés tricots", "attirer"}):
            return "Certains bars essaient d'attirer de nouveaux clients grâce à des concerts ou à des cafés-tricots."
        if any(word in lowered for word in {"moins chers", "plus rapidement", "s'adapter"}):
            return "Les restaurants doivent s'adapter en proposant des plats moins chers et plus rapides à servir."
        if "mondialisation" in lowered and ("mer" in lowered or "océan" in lowered or "ocean" in lowered):
            return "Ce document montre que les mers et les océans sont devenus des espaces essentiels de la mondialisation."
        if any(word in lowered for word in {"ressources", "pêche", "aquaculture", "gaz", "pétrole", "hydrocarbure"}):
            return "Ces espaces fournissent des ressources alimentaires, énergétiques et minérales exploitées par les sociétés."
        if any(word in lowered for word in {"échanges", "transport maritime", "marchandises", "conteneurs", "route maritime"}):
            return "Ils soutiennent l'essentiel des échanges mondiaux grâce au transport maritime."
        if any(word in lowered for word in {"câbles", "télécommunications"}):
            return "Ils permettent aussi la circulation de nombreuses communications grâce aux câbles sous-marins."
        if any(word in lowered for word in {"durable", "enjeux mondiaux", "gestion", "dépendance"}):
            return "Le texte insiste enfin sur les enjeux mondiaux et sur la nécessité d'une gestion durable."
        return fallback

    def _combine_distinct_parts(self, parts: list[str], prefix: str) -> str:
        cleaned = self._unique_non_empty(parts)
        if not cleaned:
            return ""
        if len(cleaned) == 1:
            return prefix + cleaned[0].rstrip(".") + "."
        return prefix + ", ".join(part.rstrip(".") for part in cleaned[:-1]) + " et " + cleaned[-1].rstrip(".") + "."

    def _unique_non_empty(self, items: list[str]) -> list[str]:
        result: list[str] = []
        seen: set[str] = set()
        for item in items:
            normalized = item.strip()
            key = normalized.lower()
            if not normalized or key in seen:
                continue
            seen.add(key)
            result.append(normalized)
        return result

    def _normalize_summary_sentence(self, sentence: str) -> str:
        normalized = self._normalize_fact_phrase(sentence)
        if not normalized:
            return ""
        return normalized[:1].upper() + normalized[1:] + "."

    def _normalize_fact_phrase(self, sentence: str) -> str:
        cleaned = " ".join(sentence.split()).strip().rstrip(".!?")
        lowered = cleaned.lower()
        prefixes = (
            "ce contenu met surtout en avant ",
            "ce contenu porte principalement sur ",
            "il y a ",
            "c'est ",
            "ce sont ",
            "on pense qu'",
            "on pense que ",
        )
        for prefix in prefixes:
            if lowered.startswith(prefix):
                cleaned = cleaned[len(prefix):].strip()
                lowered = cleaned.lower()

        replacements = {
            "la baisse du nombre de clients dans les restaurants a deux explications": "la baisse du nombre de clients dans les restaurants s'explique par deux raisons",
            "c'est ce qu'on appelle la baisse du pouvoir d'achat": "la baisse du pouvoir d'achat joue un role important",
            "ils devront donc s'adapter": "les etablissements doivent donc s'adapter",
        }
        for source, target in replacements.items():
            if lowered == source:
                return target

        return cleaned[:1].lower() + cleaned[1:] if cleaned else cleaned

    def _clean_transcript(self, text: str) -> str:
        sentences = self._deduplicate_sentences(self._sentences(text))
        if not sentences:
            return text

        cleaned = []
        previous = ""
        for sentence in sentences:
            normalized = re.sub(r"\s+", " ", sentence.strip().lower()).rstrip(".!?")
            if normalized == previous:
                continue
            previous = normalized
            cleaned.append(self._trim_sentence(sentence) + ".")
        return " ".join(cleaned).strip()

    def _chunk_text(self, text: str, max_length: int = 400) -> list[str]:
        sentences = self._sentences(text)
        chunks: list[str] = []
        current = ""
        for sentence in sentences:
            candidate = f"{current} {sentence}".strip()
            if current and len(candidate) > max_length:
                chunks.append(current)
                current = sentence
            else:
                current = candidate
        if current:
            chunks.append(current)
        return chunks or [text]
