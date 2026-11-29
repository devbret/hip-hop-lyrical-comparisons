import re

from comparisons.config import ARTIFACT_PHRASES


def clean_line(line: str) -> str:
    line = line.lower()

    line = line.replace("'", "'").replace("'", "'")
    line = line.replace("“", '"').replace("”", '"')

    for phrase in ARTIFACT_PHRASES:
        line = line.replace(phrase, " ")

    line = re.sub(r"\[.*?\]", " ", line)

    line = re.sub(r"[^a-z0-9\s']", " ", line)

    line = re.sub(r"(?<![a-z0-9])'|'(?![a-z0-9])", " ", line)

    line = re.sub(r"\s+", " ", line).strip()

    return line
