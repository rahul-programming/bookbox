#!/usr/bin/env python3
"""
Inserts the 100 prioritized Project Management & Agile books at the VERY TOP
of the pending pipeline queue in src/data/synthesis_tracker.json.

Works cleanly whether src/data/synthesis_tracker.json already exists (on the
user's main machine with full catalog) or does not exist yet (fresh clone).
"""

import json
import os

WORKSPACE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRACKER_PATH = os.path.join(WORKSPACE_DIR, "src/data/synthesis_tracker.json")
CATALOG_PATH = os.path.join(WORKSPACE_DIR, "scripts/pm_agile_100_catalog.json")

DIM_ID = 24
DIM_TITLE = "Project Management, Agile, Business Analysis & Delivery"


def main():
    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        pm_books = json.load(f)[:100]

    pm_ids = {b["id"] for b in pm_books}

    if os.path.exists(TRACKER_PATH):
        with open(TRACKER_PATH, "r", encoding="utf-8") as f:
            tracker = json.load(f)
    else:
        tracker = {
            "totalCatalogBooks": 0,
            "dimensionSummary": [],
            "books": [],
        }

    existing_books = tracker.get("books", [])

    completed = [b for b in existing_books if b.get("status") == "completed"]
    in_progress = [b for b in existing_books if b.get("status") == "in_progress"]
    completed_or_active_ids = {b["id"] for b in completed + in_progress}

    # Keep non-matching pending books in their original relative order
    other_pending = [
        b
        for b in existing_books
        if b.get("status") not in ("completed", "in_progress") and b["id"] not in pm_ids
    ]

    # Put Business Analysis & Requirements books FIRST, then remaining PM & Agile books (preserving priority tier order)
    candidates = [b for b in pm_books if b["id"] not in completed_or_active_ids]
    ba_first = [b for b in candidates if b.get("subcategory") == "Business Analysis & Requirements"]
    other_pm = [b for b in candidates if b.get("subcategory") != "Business Analysis & Requirements"]
    prioritized_pm = ba_first + other_pm

    new_book_list = completed + in_progress + prioritized_pm + other_pending
    for idx, b in enumerate(new_book_list, 1):
        b["index"] = idx

    tracker["books"] = new_book_list
    tracker["totalCatalogBooks"] = len(new_book_list)

    dims = tracker.setdefault("dimensionSummary", [])
    dim_entry = next((d for d in dims if d.get("dimensionId") == DIM_ID), None)
    if dim_entry:
        dim_entry["title"] = DIM_TITLE
        dim_entry["totalBooks"] = len(pm_books)
    else:
        dims.append({
            "dimensionId": DIM_ID,
            "title": DIM_TITLE,
            "totalBooks": len(pm_books),
        })

    os.makedirs(os.path.dirname(TRACKER_PATH), exist_ok=True)
    with open(TRACKER_PATH, "w", encoding="utf-8") as f:
        json.dump(tracker, f, indent=2, ensure_ascii=False)

    print(f"Updated {TRACKER_PATH}")
    print(f"Total catalog books: {len(new_book_list)}")
    print(f"Completed: {len(completed)} | In Progress: {len(in_progress)}")
    print(f"Prioritized PM & Agile books at top of queue: {len(prioritized_pm)} ({len(ba_first)} Business Analysis & Requirements first)")
    print("Top 5 pending books in pipeline:")
    pending_now = [b for b in new_book_list if b.get("status") not in ("completed", "failed", "skipped", "in_progress")]
    for b in pending_now[:5]:
        print(f"  - [{b['index']}] (P{b.get('priority', '-')}) {b['title']} — {b['author']} ({b['category']} / {b['subcategory']})")


if __name__ == "__main__":
    main()
