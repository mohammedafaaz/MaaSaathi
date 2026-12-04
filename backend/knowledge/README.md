# Postpartum Knowledge Base

This directory contains a small, source-backed bilingual collection of general postpartum education. It is reference data only: the current MaaSaathi API does not retrieve answers from these files, and no RAG or live knowledge-base integration is implemented.

## Files and structure

- `sources.json` is an array of official publications and public-health resources. Each source has a unique `source_id`, title, publishing organisation, URL, topic tags, an optional publication year, and the date it was accessed.
- `postpartum_faq.en.json` and `postpartum_faq.kn.json` are arrays of FAQ records. Each record has an ID, category, question, answer, one or more source IDs, and a review status.
- English records use `pending_clinical_review`. Kannada records use `pending_language_and_clinical_review`; the translations have not been professionally validated.

`publication_year` is `null` when a publication year was not confirmed. Source IDs remain stable so FAQ answers can refer to the matching entries in `sources.json`.

## Adding an FAQ

1. Write a short, plain-language educational question and answer supported by one or more listed sources.
2. Add the same FAQ ID and category to both language files, preserving the meaning in translation.
3. Add source IDs that exist in `sources.json`. Do not add a clinical recommendation, diagnosis, medication, or dosage that is not supported by the referenced source.
4. Keep English and Kannada review statuses pending until appropriate clinical review and, for Kannada, language review have happened.
5. Run the validator and tests below.

To add a source, use an official, reliable publication URL, record its access date, and leave `publication_year` as `null` if it cannot be verified.

## Validation and tests

From the repository root, run:

```powershell
python backend\knowledge\validate_knowledge.py
python -m pytest backend\knowledge\test_knowledge.py
```

The validator checks JSON parsing, exact record fields, required non-empty values, unique source and FAQ IDs, valid review statuses, source references, and matching English/Kannada FAQ ID sets. The tests cover the checked-in data and representative invalid records.

## Safety and review

This material is general education, not diagnosis or individualized medical advice. Warning-sign entries direct readers to professional care. The data must receive clinical review before being used to inform user-facing or AI-generated health responses. Kannada content also requires language review to confirm natural wording and meaning. Pending labels do not imply that either review has taken place.
