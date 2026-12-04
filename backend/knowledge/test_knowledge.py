import json
from pathlib import Path

import pytest

from validate_knowledge import KnowledgeValidationError, validate_knowledge


KNOWLEDGE_DIR = Path(__file__).resolve().parent


def _write_knowledge(directory: Path, sources: list, english: list, kannada: list) -> None:
    documents = {
        "sources.json": sources,
        "postpartum_faq.en.json": english,
        "postpartum_faq.kn.json": kannada,
    }
    for filename, document in documents.items():
        (directory / filename).write_text(
            json.dumps(document, ensure_ascii=False),
            encoding="utf-8",
        )


def _valid_documents() -> tuple[list, list, list]:
    sources = [
        {
            "source_id": "WHO_POSTNATAL_001",
            "title": "Postnatal care",
            "organisation": "World Health Organization",
            "url": "https://www.who.int/",
            "topics": ["postpartum recovery"],
            "publication_year": None,
            "accessed_on": "2026-12-04",
        }
    ]
    english = [
        {
            "id": "FAQ001",
            "category": "recovery",
            "question": "What can I expect?",
            "answer": "Ask your care team about concerns.",
            "source_ids": ["WHO_POSTNATAL_001"],
            "review_status": "pending_clinical_review",
        }
    ]
    kannada = [
        {
            "id": "FAQ001",
            "category": "recovery",
            "question": "ಏನನ್ನು ನಿರೀಕ್ಷಿಸಬಹುದು?",
            "answer": "ಕಳವಳಗಳ ಬಗ್ಗೆ ಆರೈಕೆ ತಂಡವನ್ನು ಕೇಳಿ.",
            "source_ids": ["WHO_POSTNATAL_001"],
            "review_status": "pending_language_and_clinical_review",
        }
    ]
    return sources, english, kannada


def test_repository_knowledge_base_is_valid() -> None:
    validate_knowledge(KNOWLEDGE_DIR)


def test_valid_bilingual_knowledge_is_accepted(tmp_path: Path) -> None:
    _write_knowledge(tmp_path, *_valid_documents())

    validate_knowledge(tmp_path)


@pytest.mark.parametrize(
    ("mutate", "message"),
    [
        (
            lambda sources, english, kannada: english[0].update(question=" "),
            "question must be a non-empty string",
        ),
        (
            lambda sources, english, kannada: sources[0].update(url="not-a-url"),
            "absolute HTTPS URL",
        ),
        (
            lambda sources, english, kannada: english[0].update(source_ids=["MISSING"]),
            "unknown source_id",
        ),
        (
            lambda sources, english, kannada: english[0].update(extra="not allowed"),
            "unexpected fields",
        ),
        (
            lambda sources, english, kannada: english[0].update(review_status=""),
            "review_status must be",
        ),
        (
            lambda sources, english, kannada: kannada[0].update(id="FAQ002"),
            "FAQ ids do not match",
        ),
    ],
)
def test_invalid_knowledge_is_rejected(tmp_path: Path, mutate, message: str) -> None:
    sources, english, kannada = _valid_documents()
    mutate(sources, english, kannada)
    _write_knowledge(tmp_path, sources, english, kannada)

    with pytest.raises(KnowledgeValidationError, match=message):
        validate_knowledge(tmp_path)


def test_duplicate_faq_ids_are_rejected(tmp_path: Path) -> None:
    sources, english, kannada = _valid_documents()
    english.append(dict(english[0]))
    kannada.append(dict(kannada[0]))
    _write_knowledge(tmp_path, sources, english, kannada)

    with pytest.raises(KnowledgeValidationError, match="Duplicate en FAQ id"):
        validate_knowledge(tmp_path)


def test_malformed_json_is_rejected(tmp_path: Path) -> None:
    (tmp_path / "sources.json").write_text("{", encoding="utf-8")
    (tmp_path / "postpartum_faq.en.json").write_text("[]", encoding="utf-8")
    (tmp_path / "postpartum_faq.kn.json").write_text("[]", encoding="utf-8")

    with pytest.raises(KnowledgeValidationError, match="Cannot load sources.json"):
        validate_knowledge(tmp_path)
