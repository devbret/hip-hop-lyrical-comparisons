from pathlib import Path

from comparisons.aggregation import build_statement_rows
from comparisons.config import INPUT_FILE, OUTPUT_CSV_FILE, OUTPUT_JSON_FILE
from comparisons.export import (
    export_dashboard_json,
    export_statement_rows_to_csv,
)
from comparisons.extraction import extract_comparison_statements


def main() -> None:
    input_path = Path(INPUT_FILE)

    if not input_path.exists():
        raise FileNotFoundError(f"Could not find input file: {INPUT_FILE}")

    text = input_path.read_text(encoding="utf-8", errors="ignore")

    comparisons = extract_comparison_statements(text)
    statement_rows = build_statement_rows(comparisons)

    export_statement_rows_to_csv(statement_rows, OUTPUT_CSV_FILE)
    export_dashboard_json(comparisons, statement_rows, OUTPUT_JSON_FILE)

    print(f"Found {len(comparisons)} total comparison lines.")
    print(f"Found {len(statement_rows)} unique comparison lines.")
    print(f"Exported enriched CSV to: {OUTPUT_CSV_FILE}")
    print(f"Exported dashboard JSON to: {OUTPUT_JSON_FILE}")


if __name__ == "__main__":
    main()
