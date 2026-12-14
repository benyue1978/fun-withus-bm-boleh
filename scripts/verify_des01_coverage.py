#!/usr/bin/env python3
"""Check the DES-01 transition IDs and required journey coverage."""
from collections import Counter
from pathlib import Path
import re

text = Path("docs/design/LEARNER_JOURNEY_MAP.md").read_text(encoding="utf-8")
rows = re.findall(r"^\|\s*(J-\d{2}[a-z]?)\s+([^|]+)\|([^\n]*)$", text, re.MULTILINE)
counts = Counter(row_id for row_id, _, _ in rows)
by_id = {row_id: f"{title} {cells}" for row_id, title, cells in rows}
expected_ids = {f"J-{number:02}" for number in range(1, 27) if number != 5} | {"J-05a", "J-05b", "J-05c"}
missing_ids = sorted(expected_ids - by_id.keys())
unknown_ids = sorted(by_id.keys() - expected_ids)
duplicate_ids = sorted(row_id for row_id, count in counts.items() if count > 1)

required = {
    "first visit": {"J-01": "First open"},
    "current edition": {"J-03": "Today resolution"},
    "daily return": {"J-03": "returns to foreground"},
    "wrong/retry": {"J-08": "Submit incorrect answer", "J-14": "Incorrect or hinted review"},
    "hint": {"J-06": "Request optional hint"},
    "Spark/save": {"J-09": "Open Spark", "J-10": "Save target"},
    "due/empty review": {"J-12": "Open due Review", "J-16": "Empty review queue"},
    "missed-day catch-up": {"J-17": "Missed days / catch-up"},
    "archive": {"J-18": "Open Archive"},
    "offline/save recovery": {
        "J-19": "Offline with valid cache",
        "J-20": "Offline without valid cache",
        "J-21": "Interrupted pack update",
        "J-22": "Save journal acknowledged",
        "J-23": "Journal write unavailable",
    },
}
missing_concepts = [
    f"{concept} ({row_id}: {phrase})"
    for concept, expected_rows in required.items()
    for row_id, phrase in expected_rows.items()
    if row_id not in by_id or phrase not in by_id[row_id]
]

if missing_ids or unknown_ids or duplicate_ids or missing_concepts:
    if missing_ids:
        print("DES-01 transition rows missing: " + ", ".join(missing_ids))
    if unknown_ids:
        print("DES-01 unexpected transition rows: " + ", ".join(unknown_ids))
    if duplicate_ids:
        print("DES-01 duplicate transition rows: " + ", ".join(duplicate_ids))
    if missing_concepts:
        print("DES-01 coverage missing: " + "; ".join(missing_concepts))
    raise SystemExit(1)

print(f"DES-01 coverage: {len(required)}/{len(required)} concepts present; {len(rows)}/{len(expected_ids)} transition rows valid")
