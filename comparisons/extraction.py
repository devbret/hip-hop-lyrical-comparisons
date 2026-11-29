import re

from comparisons.cleaning import clean_line
from comparisons.config import (
    MAX_OBJECT_WORDS,
    OBJECT_BOUNDARY_WORDS,
    TRAILING_FUNCTION_WORDS,
)


def line_contains_comparison(line: str) -> bool:
    return bool(re.search(r"\b(than|like)\b", line))


def get_comparison_type(line: str) -> str:
    has_like = bool(re.search(r"\blike\b", line))
    has_than = bool(re.search(r"\bthan\b", line))

    if has_like and has_than:
        return "both"
    if has_like:
        return "like"
    if has_than:
        return "than"

    return "unknown"


def get_marker_context(line: str) -> dict:
    words = line.split()

    for index, word in enumerate(words):
        if word in {"like", "than"}:
            return {
                "first_marker": word,
                "word_before_marker": words[index - 1] if index > 0 else "",
                "word_after_marker": words[index + 1] if index + 1 < len(words) else "",
            }

    return {
        "first_marker": "",
        "word_before_marker": "",
        "word_after_marker": "",
    }


def extract_pattern(line: str) -> str:
    context = get_marker_context(line)

    marker = context["first_marker"]
    before = context["word_before_marker"]
    after = context["word_after_marker"]

    if marker == "like" and after:
        return f"like {after}"

    if marker == "than" and before:
        return f"{before} than"

    if marker == "than" and after:
        return f"than {after}"

    return ""


def extract_comparison_object(line: str) -> str:
    match = re.search(r"\b(like|than)\b\s+(.+)$", line)

    if not match:
        return ""

    words = match.group(2).split()

    if not words:
        return ""

    kept = [words[0]]

    for word in words[1:MAX_OBJECT_WORDS]:
        if word in OBJECT_BOUNDARY_WORDS:
            break

        kept.append(word)

    while len(kept) > 1 and kept[-1] in TRAILING_FUNCTION_WORDS:
        kept.pop()

    return " ".join(kept)


def extract_than_modifier(line: str) -> str:
    words = line.split()

    for index, word in enumerate(words):
        if word == "than" and index > 0:
            return words[index - 1]

    return ""


def extract_comparison_statements(text: str) -> list[str]:
    comparisons = []

    for raw_line in text.splitlines():
        line = clean_line(raw_line)

        if not line:
            continue

        if line_contains_comparison(line):
            comparisons.append(line)

    return comparisons
