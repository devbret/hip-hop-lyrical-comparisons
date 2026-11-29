import csv
import json

from comparisons.aggregation import (
    build_object_rows,
    build_pattern_rows,
    build_summary,
    build_than_modifier_rows,
    build_word_rows,
)


def export_statement_rows_to_csv(statement_rows: list[dict], output_file: str) -> None:
    fieldnames = [
        "comparison_statement",
        "count",
        "comparison_type",
        "word_count",
        "char_count",
        "pattern",
        "comparison_object",
        "than_modifier",
        "first_marker",
        "word_before_marker",
        "word_after_marker",
    ]

    with open(output_file, "w", newline="", encoding="utf-8") as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(statement_rows)


def export_dashboard_json(
    comparisons: list[str],
    statement_rows: list[dict],
    output_file: str
) -> None:
    dashboard_data = {
        "summary": build_summary(comparisons, statement_rows),
        "statements": statement_rows,
        "patterns": build_pattern_rows(statement_rows),
        "comparison_objects": build_object_rows(statement_rows),
        "than_modifiers": build_than_modifier_rows(statement_rows),
        "words": build_word_rows(comparisons),
    }

    with open(output_file, "w", encoding="utf-8") as jsonfile:
        json.dump(dashboard_data, jsonfile, indent=2)
