INPUT_FILE = "lyrics.txt"

OUTPUT_CSV_FILE = "comparison_statements.csv"
OUTPUT_JSON_FILE = "comparison_dashboard.json"

ARTIFACT_PHRASES = []

MAX_OBJECT_WORDS = 4

OBJECT_BOUNDARY_WORDS = frozenset({
    "like",
    "than",
    "and",
    "but",
    "or",
    "nor",
    "so",
    "yet",
    "cause",
    "because",
    "when",
    "while",
    "if",
    "though",
    "although",
    "who",
    "which",
    "that",
    "til",
    "till",
    "until",
})

TRAILING_FUNCTION_WORDS = frozenset({
    "a",
    "an",
    "the",
    "of",
    "in",
    "on",
    "at",
    "with",
    "from",
    "for",
    "to",
    "my",
    "your",
    "his",
    "her",
    "its",
    "our",
    "their",
})
