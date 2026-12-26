#!/usr/bin/env python3
"""
Inserts the 100 newly curated books at the top of the pending queue in
src/data/synthesis_tracker.json:
  - 25 Introverts & Introversion books (Dimension 25)
  - 25 Storytelling books (Dimension 26)
  - 50 Dating books (Dimension 27, Category: Dating)

Preserves all completed, in_progress, and existing pending books cleanly.
"""

import json
import os

WORKSPACE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRACKER_PATH = os.path.join(WORKSPACE_DIR, "src/data/synthesis_tracker.json")
SCRIPTS_DIR = os.path.join(WORKSPACE_DIR, "scripts")

CATALOGS = [
    (25, "Introversion, Quiet Strength & Social Energy Mastery", os.path.join(SCRIPTS_DIR, "introverts_25_catalog.json")),
    (26, "Storytelling, Narrative Craft & Persuasive Stories", os.path.join(SCRIPTS_DIR, "storytelling_25_catalog.json")),
    (27, "Dating, Attraction, Banter, Stories, Games & Modern Romance", os.path.join(SCRIPTS_DIR, "dating_50_catalog.json")),
]


def main():
    new_catalog_books = []
    dim_meta = []
    for dim_id, dim_title, path in CATALOGS:
        with open(path, "r", encoding="utf-8") as f:
            items = json.load(f)
        new_catalog_books.extend(items)
        dim_meta.append((dim_id, dim_title, len(items)))

    new_ids = {b["id"] for b in new_catalog_books}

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

    other_pending = [
        b
        for b in existing_books
        if b.get("status") not in ("completed", "in_progress") and b["id"] not in new_ids
    ]

    candidates = [b for b in new_catalog_books if b["id"] not in completed_or_active_ids]

    new_book_list = completed + in_progress + candidates + other_pending
    for idx, b in enumerate(new_book_list, 1):
        b["index"] = idx

    tracker["books"] = new_book_list
    tracker["totalCatalogBooks"] = len(new_book_list)

    dims = tracker.setdefault("dimensionSummary", [])
    for dim_id, dim_title, total in dim_meta:
        dim_entry = next((d for d in dims if d.get("dimensionId") == dim_id), None)
        if dim_entry:
            dim_entry["title"] = dim_title
            dim_entry["totalBooks"] = total
        else:
            dims.append({
                "dimensionId": dim_id,
                "title": dim_title,
                "totalBooks": total,
            })

    os.makedirs(os.path.dirname(TRACKER_PATH), exist_ok=True)
    with open(TRACKER_PATH, "w", encoding="utf-8") as f:
        json.dump(tracker, f, indent=2, ensure_ascii=False)

    print(f"Updated {TRACKER_PATH}")
    print(f"Total catalog books: {len(new_book_list)}")
    print(f"Completed: {len(completed)} | In Progress: {len(in_progress)} | Newly queued: {len(candidates)}")
    for dim_id, dim_title, total in dim_meta:
        print(f"  - Dim {dim_id}: {dim_title} ({total} books)")


if __name__ == "__main__":
    main()
