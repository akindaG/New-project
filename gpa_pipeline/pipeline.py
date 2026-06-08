"""Build curated GPA tables and reports from normalized grade records."""

from __future__ import annotations

import csv
import json
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean, median
from typing import Any

from .config import GRADE_POINTS, INVALID_STATUSES, MODULES, ParsedGrade


SUMMARY_BUCKETS = [
    ("4.00", 4.0, 4.0),
    ("3.70-3.99", 3.7, 3.999999),
    ("3.30-3.69", 3.3, 3.699999),
    ("3.00-3.29", 3.0, 3.299999),
    ("2.70-2.99", 2.7, 2.999999),
    ("2.00-2.69", 2.0, 2.699999),
    ("1.00-1.99", 1.0, 1.999999),
    ("0.00-0.99", 0.0, 0.999999),
]
CSV_FORMULA_PREFIXES = ("=", "+", "@")


def run_pipeline(records: list[ParsedGrade], output_root: Path) -> dict[str, Any]:
    """Create staging, curated, and report outputs."""
    output_root.mkdir(parents=True, exist_ok=True)
    staging_dir = output_root / "staging"
    curated_dir = output_root / "curated"
    reports_dir = output_root / "reports"
    for directory in (staging_dir, curated_dir, reports_dir):
        directory.mkdir(exist_ok=True)

    extracted_rows = extract_student_grade_rows(records)
    _write_csv(staging_dir / "extracted_student_grades.csv", extracted_rows)
    _write_json(staging_dir / "extracted_student_grades.json", extracted_rows)

    normalized_rows = normalize_records(records)
    _write_csv(staging_dir / "normalized_grades.csv", normalized_rows)
    _write_json(staging_dir / "normalized_grades.json", normalized_rows)

    master_rows = build_master_table(records)
    _write_csv(curated_dir / "master_all_students.csv", master_rows)
    _write_json(curated_dir / "master_all_students.json", master_rows)

    eligible_rows, excluded_rows = split_eligibility(master_rows)
    _write_csv(curated_dir / "eligible_students.csv", eligible_rows)
    _write_json(curated_dir / "eligible_students.json", eligible_rows)
    _write_csv(reports_dir / "excluded_students.csv", excluded_rows)
    _write_json(reports_dir / "excluded_students.json", excluded_rows)

    ranking_rows = sorted(
        eligible_rows,
        key=lambda row: (-float(row["semester_gpa"]), row["student_id"]),
    )
    ranking_rows = _rank_with_ties(ranking_rows)
    _write_csv(reports_dir / "ranking.csv", ranking_rows)
    _write_json(reports_dir / "ranking.json", ranking_rows)

    distribution_rows = build_distribution(eligible_rows)
    _write_csv(reports_dir / "gpa_distribution.csv", distribution_rows)
    _write_json(reports_dir / "gpa_distribution.json", distribution_rows)

    summary = build_summary(eligible_rows, excluded_rows, ranking_rows, distribution_rows)
    _write_json(reports_dir / "summary.json", summary)

    return summary


def extract_student_grade_rows(records: list[ParsedGrade]) -> list[dict[str, Any]]:
    """Return the minimal student_id/module/grade extraction table."""
    rows = []
    seen: dict[tuple[str, str], ParsedGrade] = {}
    for record in records:
        key = (record.student_id, record.module)
        previous = seen.get(key)
        if previous and previous.grade != record.grade:
            raise ValueError(
                "Conflicting duplicate grades for "
                f"{record.student_id} in {record.module}: "
                f"{previous.grade} ({previous.source_file}:{previous.source_line}) vs "
                f"{record.grade} ({record.source_file}:{record.source_line})"
            )
        seen[key] = record

    for record in seen.values():
        rows.append(
            {
                "student_id": record.student_id,
                "module": record.module,
                "grade": record.grade,
                "source_file": record.source_file,
                "source_line": record.source_line,
            }
        )
    return sorted(rows, key=lambda row: (row["student_id"], row["module"]))


def normalize_records(records: list[ParsedGrade]) -> list[dict[str, Any]]:
    """Convert parser records into a stable long-form staging table."""
    rows = []
    seen: dict[tuple[str, str], ParsedGrade] = {}
    for record in records:
        key = (record.student_id, record.module)
        previous = seen.get(key)
        if previous and previous.grade != record.grade:
            raise ValueError(
                "Conflicting duplicate grades for "
                f"{record.student_id} in {record.module}: "
                f"{previous.grade} ({previous.source_file}:{previous.source_line}) vs "
                f"{record.grade} ({record.source_file}:{record.source_line})"
            )
        seen[key] = record

    for record in seen.values():
        rows.append(
            {
                "student_id": record.student_id,
                "student_name": record.student_name,
                "module": record.module,
                "grade": record.grade,
                "grade_point": "" if record.grade_point is None else record.grade_point,
                "is_valid_grade": record.grade in GRADE_POINTS,
                "source_file": record.source_file,
                "source_line": record.source_line,
            }
        )
    return sorted(rows, key=lambda row: (row["student_id"], row["module"]))


def build_master_table(records: list[ParsedGrade]) -> list[dict[str, Any]]:
    """Pivot records to one student row with one grade column per module."""
    by_student: dict[str, dict[str, ParsedGrade]] = defaultdict(dict)
    names: dict[str, Counter[str]] = defaultdict(Counter)

    for record in records:
        existing = by_student[record.student_id].get(record.module)
        if existing and existing.grade != record.grade:
            raise ValueError(
                "Conflicting duplicate grades for "
                f"{record.student_id} in {record.module}: "
                f"{existing.grade} vs {record.grade}"
            )
        by_student[record.student_id][record.module] = record
        if record.student_name:
            names[record.student_id][record.student_name] += 1

    rows: list[dict[str, Any]] = []
    for student_id in sorted(by_student):
        row: dict[str, Any] = {
            "student_id": student_id,
            "student_name": _best_name(names[student_id]),
        }
        for module in MODULES:
            record = by_student[student_id].get(module)
            row[f"{module} grade"] = record.grade if record else ""
            row[f"{module} point"] = "" if not record or record.grade_point is None else record.grade_point
        rows.append(row)
    return rows


def split_eligibility(
    master_rows: list[dict[str, Any]]
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Return eligible students and excluded students with reasons."""
    eligible_rows: list[dict[str, Any]] = []
    excluded_rows: list[dict[str, Any]] = []

    for row in master_rows:
        invalid_reasons = []
        grade_points = []
        eligible_row = {
            "student_id": row["student_id"],
            "student_name": row["student_name"],
        }

        for module in MODULES:
            grade = row[f"{module} grade"]
            eligible_row[f"{module} grade"] = grade
            if grade in GRADE_POINTS:
                grade_points.append(GRADE_POINTS[grade])
            elif grade in INVALID_STATUSES:
                invalid_reasons.append(f"{module}: invalid status {grade}")
            elif grade:
                invalid_reasons.append(f"{module}: non-GPA status {grade}")
            else:
                invalid_reasons.append(f"{module}: missing grade")

        if invalid_reasons:
            excluded_rows.append(
                {
                    "student_id": row["student_id"],
                    "student_name": row["student_name"],
                    "exclusion_reasons": "; ".join(invalid_reasons),
                }
            )
            continue

        semester_gpa = sum(grade_points) / len(MODULES)
        eligible_row["semester_gpa"] = _format_gpa(semester_gpa)
        eligible_rows.append(eligible_row)

    return eligible_rows, excluded_rows


def build_distribution(eligible_rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    gpas = [float(row["semester_gpa"]) for row in eligible_rows]
    rows = []
    for label, low, high in SUMMARY_BUCKETS:
        rows.append(
            {
                "bucket": label,
                "student_count": sum(1 for gpa in gpas if low <= gpa <= high),
            }
        )
    return rows


def build_summary(
    eligible_rows: list[dict[str, Any]],
    excluded_rows: list[dict[str, Any]],
    ranking_rows: list[dict[str, Any]],
    distribution_rows: list[dict[str, Any]],
) -> dict[str, Any]:
    gpas = [float(row["semester_gpa"]) for row in eligible_rows]
    return {
        "eligible_students": len(eligible_rows),
        "excluded_students": len(excluded_rows),
        "gpa_stats": {
            "mean": _format_gpa(mean(gpas)) if gpas else None,
            "median": _format_gpa(median(gpas)) if gpas else None,
            "max": _format_gpa(max(gpas)) if gpas else None,
            "min": _format_gpa(min(gpas)) if gpas else None,
        },
        "top_10_gpa_students": ranking_rows[:10],
        "gpa_distribution": distribution_rows,
    }


def _rank_with_ties(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    ranked = []
    previous_gpa: str | None = None
    previous_rank = 0
    for idx, row in enumerate(rows, start=1):
        current_gpa = row["semester_gpa"]
        rank = previous_rank if current_gpa == previous_gpa else idx
        ranked.append({"rank": rank, **row})
        previous_gpa = current_gpa
        previous_rank = rank
    return ranked


def _format_gpa(value: float) -> str:
    return f"{value:.3f}"


def _best_name(counter: Counter[str]) -> str:
    if not counter:
        return ""
    return sorted(counter.items(), key=lambda item: (-item[1], -len(item[0]), item[0]))[0][0]


def _write_csv(path: Path, rows: list[dict[str, Any]]) -> None:
    if not rows:
        path.write_text("", encoding="utf-8")
        return
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(_sanitize_csv_row(row) for row in rows)


def _write_json(path: Path, data: Any) -> None:
    path.write_text(json.dumps(data, indent=2), encoding="utf-8")


def _sanitize_csv_row(row: dict[str, Any]) -> dict[str, Any]:
    return {key: _sanitize_csv_cell(value) for key, value in row.items()}


def _sanitize_csv_cell(value: Any) -> Any:
    if not isinstance(value, str) or not value:
        return value

    cleaned = value.replace("\r", " ").replace("\n", " ")
    if cleaned.startswith(CSV_FORMULA_PREFIXES) or (
        cleaned.startswith("-") and len(cleaned) > 1
    ):
        return "'" + cleaned
    return cleaned
