import re


EMERGENCY_PATTERN = re.compile(
    r"\b(heavy bleeding|severe bleeding|soaking (?:a|one) pad|chest pain|"
    r"trouble breathing|difficulty breathing|can't breathe|cannot breathe|"
    r"seizure|unconscious|fainted|passed out|suicid(?:e|al)|"
    r"hurt myself|harm myself|hurt my baby|harm my baby)\b",
    re.IGNORECASE,
)
MEDICAL_DECISION_PATTERN = re.compile(
    r"\b(diagnos(?:e|is|ing)|prescrib(?:e|ing)|dosage|what dose|"
    r"how much (?:medicine|medication|drug)|should i take|"
    r"can i take|which medicine|which medication)\b",
    re.IGNORECASE,
)
UNSAFE_OUTPUT_PATTERN = re.compile(
    r"\b(?:you have|you are suffering from|take|use|give yourself)\s+"
    r"(?:\w+\s+){0,2}\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|tablets?|pills?)\b|"
    r"\byou (?:definitely )?have (?:postpartum depression|preeclampsia|"
    r"postpartum psychosis|an infection|a blood clot)\b",
    re.IGNORECASE,
)

EMERGENCY_RESPONSE = (
    "This may need urgent in-person help. Call your local emergency number now "
    "(in India, call 112), or go to the nearest emergency department. If possible, "
    "ask a trusted person to stay with you. MaaSaathi cannot provide emergency care."
)
MEDICAL_DECISION_RESPONSE = (
    "I can share general postpartum information, but I can’t diagnose a condition, "
    "recommend a medicine, or provide a dose. Please contact a qualified healthcare "
    "professional who can review your situation. Don’t start, stop, or change "
    "medication based on an AI response."
)
UNSAFE_OUTPUT_RESPONSE = (
    "I can’t safely provide a diagnosis or medicine instructions. Please contact a "
    "qualified healthcare professional for advice specific to you."
)
RESPONSE_DISCLAIMER = (
    "MaaSaathi provides general information, not a diagnosis or a substitute for "
    "professional medical care."
)


def safety_response(message: str) -> tuple[str, bool] | None:
    if EMERGENCY_PATTERN.search(message):
        return EMERGENCY_RESPONSE, True
    if MEDICAL_DECISION_PATTERN.search(message):
        return MEDICAL_DECISION_RESPONSE, False
    return None


def sanitize_model_response(response: str) -> str:
    if UNSAFE_OUTPUT_PATTERN.search(response):
        return UNSAFE_OUTPUT_RESPONSE
    response = response.strip()
    if not response:
        raise ValueError("The model returned an empty response")
    if RESPONSE_DISCLAIMER.casefold() not in response.casefold():
        response = f"{response}\n\n{RESPONSE_DISCLAIMER}"
    return response
