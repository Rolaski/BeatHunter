import re
import unicodedata
from thefuzz import fuzz


def normalize(text: str) -> str:
    """Normalize text for comparison: lowercase, strip accents, remove punctuation."""
    text = text.lower().strip()
    nfkd = unicodedata.normalize("NFKD", text)
    ascii_text = "".join(c for c in nfkd if not unicodedata.combining(c))
    ascii_text = re.sub(r"[^\w\s]", "", ascii_text)
    ascii_text = re.sub(r"\s+", " ", ascii_text).strip()
    return ascii_text


def fuzzy_match(user_input: str, correct: str, threshold: int = 75) -> bool:
    """Check if user input matches the correct answer using fuzzy matching."""
    if not user_input or not correct:
        return False

    norm_input = normalize(user_input)
    norm_correct = normalize(correct)

    if norm_input == norm_correct:
        return True

    ratio = fuzz.ratio(norm_input, norm_correct)
    partial = fuzz.partial_ratio(norm_input, norm_correct)
    token_sort = fuzz.token_sort_ratio(norm_input, norm_correct)

    best = max(ratio, partial, token_sort)
    return best >= threshold
