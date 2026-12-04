import json
from datetime import date
from pathlib import Path
from typing import Any
from urllib.parse import urlparse


SOURCE_FIELDS = {
    "source_id",
    "title",
    "organisation",
    "url",
    "topics",
    "publication_year",
    "accessed_on",
}
FAQ_FIELDS = {
    "id",
    "category",
    "question",
    "answer",
    "source_ids",
    "review_status",
}
ENGLISH_REVIEW_STATUS = "pending_clinical_review"
KANNADA_REVIEW_STATUS = "pending_language_and_clinical_review"


class KnowledgeValidationError(ValueError):
    """Raised when a knowledge-base file does not match its schema."""


def _load_json(path: Path) -> Any:
    try:
        with path.open(encoding="utf-8") as file:
            return json.load(file)
    except (OSError, json.JSONDecodeError) as error:
        raise KnowledgeValidationError(f"Cannot load {path.name}: {error}") from error


def _require_exact_fields(record: Any, fields: set[str], label: str) -> dict[str, Any]:
    if not isinstance(record, dict):
        raise KnowledgeValidationError(f"{label} must be a JSON object")
    actual_fields = set(record)
    missing = fields - actual_fields
    unexpected = actual_fields - fields
    if missing or unexpected:
        details = []
        if missing:
            details.append(f"missing fields: {sorted(missing)}")
        if unexpected:
            details.append(f"unexpected fields: {sorted(unexpected)}")
        raise KnowledgeValidationError(f"{label} has " + "; ".join(details))
    return record


def _require_nonempty_string(value: Any, label: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise KnowledgeValidationError(f"{label} must be a non-empty string")
    return value


def _validate_sources(sources: Any) -> set[str]:
    if not isinstance(sources, list) or not sources:
        raise KnowledgeValidationError("sources.json must contain a non-empty array")

    source_ids: set[str] = set()
    for index, value in enumerate(sources):
        label = f"source record {index + 1}"
        record = _require_exact_fields(value, SOURCE_FIELDS, label)
        source_id = _require_nonempty_string(record["source_id"], f"{label}.source_id")
        if source_id in source_ids:
            raise KnowledgeValidationError(f"Duplicate source_id: {source_id}")
        source_ids.add(source_id)

        for field in ("title", "organisation", "url"):
            _require_nonempty_string(record[field], f"{label}.{field}")
        source_url = urlparse(record["url"])
        if source_url.scheme != "https" or not source_url.netloc:
            raise KnowledgeValidationError(f"{label}.url must be an absolute HTTPS URL")
        topics = record["topics"]
        if (
            not isinstance(topics, list)
            or not topics
            or any(not isinstance(topic, str) or not topic.strip() for topic in topics)
        ):
            raise KnowledgeValidationError(f"{label}.topics must be a non-empty array of strings")

        year = record["publication_year"]
        if year is not None and (isinstance(year, bool) or not isinstance(year, int)):
            raise KnowledgeValidationError(f"{label}.publication_year must be an integer or null")

        accessed_on = _require_nonempty_string(record["accessed_on"], f"{label}.accessed_on")
        try:
            if date.fromisoformat(accessed_on).isoformat() != accessed_on:
                raise ValueError("date is not in YYYY-MM-DD format")
        except ValueError as error:
            raise KnowledgeValidationError(f"{label}.accessed_on must be a valid YYYY-MM-DD date") from error
    return source_ids


def _validate_faqs(
    faqs: Any,
    language: str,
    source_ids: set[str],
) -> set[str]:
    if not isinstance(faqs, list) or not faqs:
        raise KnowledgeValidationError(f"postpartum_faq.{language}.json must contain a non-empty array")

    expected_status = (
        ENGLISH_REVIEW_STATUS if language == "en" else KANNADA_REVIEW_STATUS
    )
    faq_ids: set[str] = set()
    for index, value in enumerate(faqs):
        label = f"{language} FAQ record {index + 1}"
        record = _require_exact_fields(value, FAQ_FIELDS, label)
        faq_id = _require_nonempty_string(record["id"], f"{label}.id")
        if faq_id in faq_ids:
            raise KnowledgeValidationError(f"Duplicate {language} FAQ id: {faq_id}")
        faq_ids.add(faq_id)

        for field in ("category", "question", "answer"):
            _require_nonempty_string(record[field], f"{label}.{field}")
        if record["review_status"] != expected_status:
            raise KnowledgeValidationError(
                f"{label}.review_status must be {expected_status!r}"
            )

        references = record["source_ids"]
        if not isinstance(references, list) or not references:
            raise KnowledgeValidationError(f"{label}.source_ids must be a non-empty array")
        for source_id in references:
            _require_nonempty_string(source_id, f"{label}.source_ids entry")
            if source_id not in source_ids:
                raise KnowledgeValidationError(
                    f"{label} references unknown source_id: {source_id}"
                )
    return faq_ids


def validate_knowledge(knowledge_dir: Path) -> None:
    """Load and validate source and bilingual FAQ JSON files in a directory."""
    sources = _load_json(knowledge_dir / "sources.json")
    english = _load_json(knowledge_dir / "postpartum_faq.en.json")
    kannada = _load_json(knowledge_dir / "postpartum_faq.kn.json")

    source_ids = _validate_sources(sources)
    english_ids = _validate_faqs(english, "en", source_ids)
    kannada_ids = _validate_faqs(kannada, "kn", source_ids)
    if english_ids != kannada_ids:
        missing_in_kannada = sorted(english_ids - kannada_ids)
        missing_in_english = sorted(kannada_ids - english_ids)
        raise KnowledgeValidationError(
            "English and Kannada FAQ ids do not match "
            f"(missing in Kannada: {missing_in_kannada}; "
            f"missing in English: {missing_in_english})"
        )


if __name__ == "__main__":
    validate_knowledge(Path(__file__).resolve().parent)
    print("Knowledge base is valid.")
