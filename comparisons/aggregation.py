from collections import Counter

from comparisons.extraction import (
    extract_comparison_object,
    extract_pattern,
    extract_than_modifier,
    get_comparison_type,
    get_marker_context,
)


def build_statement_rows(comparisons: list[str]) -> list[dict]:
    counts = Counter(comparisons)

    rows = []

    for statement, count in counts.items():
        context = get_marker_context(statement)

        rows.append({
            "comparison_statement": statement,
            "count": count,
            "comparison_type": get_comparison_type(statement),
            "word_count": len(statement.split()),
            "char_count": len(statement),
            "pattern": extract_pattern(statement),
            "comparison_object": extract_comparison_object(statement),
            "than_modifier": extract_than_modifier(statement),
            "first_marker": context["first_marker"],
            "word_before_marker": context["word_before_marker"],
            "word_after_marker": context["word_after_marker"],
        })

    rows.sort(key=lambda row: (-row["count"], row["comparison_statement"]))

    return rows


def build_pattern_rows(statement_rows: list[dict]) -> list[dict]:
    pattern_counts = Counter()

    for row in statement_rows:
        pattern = row["pattern"]

        if pattern:
            pattern_counts[pattern] += row["count"]

    return [
        {
            "pattern": pattern,
            "count": count,
        }
        for pattern, count in pattern_counts.most_common()
    ]


def build_object_rows(statement_rows: list[dict]) -> list[dict]:
    object_counts = Counter()

    for row in statement_rows:
        comparison_object = row["comparison_object"]

        if comparison_object:
            object_counts[comparison_object] += row["count"]

    return [
        {
            "comparison_object": comparison_object,
            "count": count,
        }
        for comparison_object, count in object_counts.most_common()
    ]


def build_than_modifier_rows(statement_rows: list[dict]) -> list[dict]:
    modifier_counts = Counter()

    for row in statement_rows:
        modifier = row["than_modifier"]

        if modifier:
            modifier_counts[modifier] += row["count"]

    return [
        {
            "than_modifier": modifier,
            "count": count,
        }
        for modifier, count in modifier_counts.most_common()
    ]


def build_word_rows(comparisons: list[str]) -> list[dict]:
    word_counts = Counter()

    for line in comparisons:
        for word in line.split():
            word_counts[word] += 1

    return [
        {
            "word": word,
            "count": count,
        }
        for word, count in word_counts.most_common()
    ]


def build_summary(comparisons: list[str], statement_rows: list[dict]) -> dict:
    type_counts = Counter(row["comparison_type"] for row in statement_rows)

    return {
        "total_comparison_lines": len(comparisons),
        "unique_comparison_lines": len(statement_rows),
        "like_statement_count": type_counts.get("like", 0),
        "than_statement_count": type_counts.get("than", 0),
        "both_statement_count": type_counts.get("both", 0),
        "average_word_count": round(
            sum(row["word_count"] * row["count"] for row in statement_rows) / len(comparisons),
            2
        ) if comparisons else 0,
        "average_char_count": round(
            sum(row["char_count"] * row["count"] for row in statement_rows) / len(comparisons),
            2
        ) if comparisons else 0,
    }
