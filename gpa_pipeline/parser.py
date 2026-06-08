"""Parsers for pasted text and CSV module grade sheets."""

from __future__ import annotations

import csv
import re
import zipfile
from pathlib import Path
from typing import Iterable

from .config import (
    KNOWN_GRADE_TOKENS,
    MAX_EXCEL_COLUMNS,
    MAX_EXCEL_ROWS,
    MAX_EXCEL_WORKSHEETS,
    MAX_INPUT_FILE_BYTES,
    MAX_XLSX_COMPRESSION_RATIO,
    MAX_XLSX_ENTRIES,
    MAX_XLSX_ENTRY_BYTES,
    MAX_XLSX_TOTAL_UNCOMPRESSED_BYTES,
    MODULE_ALIASES,
    MODULES,
    ParsedGrade,
)


HEADER_ID_HINTS = ("student", "registration", "reg", "index", "id", "number", "no")
HEADER_NAME_HINTS = ("name", "student name")
HEADER_GRADE_HINTS = ("grade", "result", "status")
NOISE_WORDS = {
    "student",
    "students",
    "registration",
    "reg",
    "index",
    "number",
    "name",
    "grade",
    "status",
    "result",
    "module",
    "course",
    "final",
    "marks",
}
GRADE_PATTERN = r"(?:A\+|A-|A|B\+|B-|B|C\+|C-|C|D\+|D|E|IEE|ICA|-)"


def discover_module_files(input_dir: Path) -> dict[str, Path]:
    """Find one raw file for each configured module based on filename aliases."""
    files = [
        path
        for path in sorted(input_dir.iterdir())
        if path.is_file() and path.suffix.lower() in {".txt", ".csv", ".tsv", ".xlsx"}
    ]
    discovered: dict[str, Path] = {}

    for module, aliases in MODULE_ALIASES.items():
        matches = []
        for path in files:
            searchable = _clean_key(path.stem)
            if any(_clean_key(alias) in searchable for alias in aliases):
                matches.append(path)
        if len(matches) > 1:
            raise ValueError(
                f"Multiple files look like '{module}': "
                + ", ".join(str(path) for path in matches)
            )
        if matches:
            discovered[module] = matches[0]

    return discovered


def parse_module_file(path: Path, module: str) -> list[ParsedGrade]:
    """Parse a single module grade sheet from CSV, TSV, or pasted plain text."""
    if path.suffix.lower() == ".xlsx":
        return parse_excel_module_file(path, module)

    text = path.read_text(encoding="utf-8-sig")
    if _looks_like_csv(path, text):
        rows = _parse_csv_rows(text)
        parsed = _parse_structured_rows(rows, module, path)
        if parsed:
            return parsed

    return _parse_plain_text(text, module, path)


def parse_all_module_files(module_files: dict[str, Path]) -> list[ParsedGrade]:
    """Parse all module files into normalized long-form records."""
    records: list[ParsedGrade] = []
    for module in MODULES:
        path = module_files.get(module)
        if path is None:
            continue
        records.extend(parse_module_file(path, module))
    return records


def extract_student_grades_from_text(path: Path, module: str) -> list[ParsedGrade]:
    """Extract only student_id and grade/status from raw pasted text lines."""
    text = path.read_text(encoding="utf-8-sig")
    records: list[ParsedGrade] = []
    for line_number, line in enumerate(text.splitlines(), start=1):
        parsed = _extract_student_grade_line(line, module, path, line_number)
        if parsed:
            records.append(parsed)
    return records


def parse_excel_module_file(path: Path, module: str) -> list[ParsedGrade]:
    """Parse student_id and grade/status from an Excel workbook."""
    _preflight_xlsx(path)
    try:
        from openpyxl import load_workbook
    except ImportError as exc:
        raise RuntimeError(
            "Excel parsing requires openpyxl. Use the bundled Codex Python runtime "
            "or install openpyxl in your Python environment."
        ) from exc

    workbook = load_workbook(path, data_only=True, read_only=True)
    if len(workbook.worksheets) > MAX_EXCEL_WORKSHEETS:
        raise ValueError(
            f"Workbook has {len(workbook.worksheets)} worksheets; "
            f"limit is {MAX_EXCEL_WORKSHEETS}: {path}"
        )
    records: list[ParsedGrade] = []

    try:
        for worksheet in workbook.worksheets:
            if worksheet.max_column > MAX_EXCEL_COLUMNS:
                raise ValueError(
                    f"Worksheet '{worksheet.title}' has {worksheet.max_column} columns; "
                    f"limit is {MAX_EXCEL_COLUMNS}: {path}"
                )

            header_index: int | None = None
            headers: list[str] = []
            id_idx: int | None = None
            grade_idx: int | None = None

            for row_number, values in enumerate(
                worksheet.iter_rows(values_only=True), start=1
            ):
                if row_number > MAX_EXCEL_ROWS:
                    raise ValueError(
                        f"Worksheet '{worksheet.title}' exceeds {MAX_EXCEL_ROWS} rows: {path}"
                    )

                row = ["" if cell is None else str(cell).strip() for cell in values]
                if header_index is None:
                    if row_number > 10:
                        break
                    normalized = [_normalize_header(cell) for cell in row]
                    current_id_idx = _find_id_column(normalized)
                    current_grade_idx = _find_column(normalized, HEADER_GRADE_HINTS)
                    if current_id_idx is None or current_grade_idx is None:
                        continue
                    header_index = row_number
                    headers = normalized
                    id_idx = current_id_idx
                    grade_idx = current_grade_idx
                    continue

                if id_idx is None or grade_idx is None:
                    continue
                row = _pad_row(row, len(headers))
                student_id = clean_student_id(row[id_idx])
                grade = normalize_grade_or_status(row[grade_idx])
                if not student_id or grade is None:
                    continue
                records.append(
                    ParsedGrade(
                        student_id=student_id,
                        student_name="",
                        module=module,
                        grade=grade,
                        source_file=str(path),
                        source_line=row_number,
                    )
                )
    finally:
        workbook.close()

    return records


def _preflight_xlsx(path: Path) -> None:
    """Reject oversized or XML-entity-bearing workbooks before parsing."""
    file_size = path.stat().st_size
    if file_size > MAX_INPUT_FILE_BYTES:
        raise ValueError(
            f"Input file is {file_size} bytes; limit is {MAX_INPUT_FILE_BYTES}: {path}"
        )

    try:
        with zipfile.ZipFile(path) as archive:
            entries = archive.infolist()
            if len(entries) > MAX_XLSX_ENTRIES:
                raise ValueError(
                    f"XLSX has {len(entries)} zip entries; limit is {MAX_XLSX_ENTRIES}: {path}"
                )

            total_uncompressed = 0
            for entry in entries:
                total_uncompressed += entry.file_size
                if entry.file_size > MAX_XLSX_ENTRY_BYTES:
                    raise ValueError(
                        f"XLSX entry is too large ({entry.file_size} bytes): {entry.filename}"
                    )
                if total_uncompressed > MAX_XLSX_TOTAL_UNCOMPRESSED_BYTES:
                    raise ValueError(
                        "XLSX uncompressed content exceeds "
                        f"{MAX_XLSX_TOTAL_UNCOMPRESSED_BYTES} bytes: {path}"
                    )
                if entry.compress_size and entry.file_size / entry.compress_size > MAX_XLSX_COMPRESSION_RATIO:
                    raise ValueError(
                        f"XLSX entry has suspicious compression ratio: {entry.filename}"
                    )
                if entry.filename.lower().endswith((".xml", ".rels")):
                    with archive.open(entry) as handle:
                        sample = handle.read(min(entry.file_size, 1024 * 1024)).upper()
                    if b"<!DOCTYPE" in sample or b"<!ENTITY" in sample:
                        raise ValueError(
                            f"XLSX XML entity declarations are not allowed: {entry.filename}"
                        )
    except zipfile.BadZipFile as exc:
        raise ValueError(f"Invalid XLSX zip container: {path}") from exc


def _parse_csv_rows(text: str) -> list[list[str]]:
    sample = text[:4096]
    try:
        dialect = csv.Sniffer().sniff(sample, delimiters=",\t;|")
    except csv.Error:
        dialect = csv.excel
    return [
        [cell.strip() for cell in row]
        for row in csv.reader(text.splitlines(), dialect)
        if any(cell.strip() for cell in row)
    ]


def _parse_structured_rows(
    rows: list[list[str]], module: str, path: Path
) -> list[ParsedGrade]:
    if not rows:
        return []

    header_index = _find_header_row(rows)
    if header_index is None:
        return _parse_column_rows(rows, module, path)

    headers = [_normalize_header(cell) for cell in rows[header_index]]
    id_idx = _find_id_column(headers)
    name_idx = _find_column(headers, HEADER_NAME_HINTS)
    grade_idx = _find_column(headers, HEADER_GRADE_HINTS)
    if id_idx is None or grade_idx is None:
        return []

    records: list[ParsedGrade] = []
    for offset, row in enumerate(rows[header_index + 1 :], start=header_index + 2):
        row = _pad_row(row, len(headers))
        student_id = clean_student_id(row[id_idx])
        grade = normalize_grade_or_status(row[grade_idx])
        if not student_id or grade is None:
            continue
        student_name = row[name_idx].strip() if name_idx is not None else ""
        records.append(
            ParsedGrade(
                student_id=student_id,
                student_name=student_name,
                module=module,
                grade=grade,
                source_file=str(path),
                source_line=offset,
            )
        )
    return records


def _parse_column_rows(rows: list[list[str]], module: str, path: Path) -> list[ParsedGrade]:
    records: list[ParsedGrade] = []
    for line_number, row in enumerate(rows, start=1):
        parsed = _parse_cells(row, module, path, line_number)
        if parsed:
            records.append(parsed)
    return records


def _parse_plain_text(text: str, module: str, path: Path) -> list[ParsedGrade]:
    records: list[ParsedGrade] = []
    for line_number, line in enumerate(text.splitlines(), start=1):
        clean_line = line.strip()
        if not clean_line:
            continue
        cells = _split_pasted_line(clean_line)
        parsed = _parse_cells(cells, module, path, line_number)
        if parsed:
            records.append(parsed)
    return records


def _extract_student_grade_line(
    line: str, module: str, path: Path, line_number: int
) -> ParsedGrade | None:
    clean_line = line.strip()
    if not clean_line or _looks_like_noise_line(clean_line):
        return None

    grade_match = _find_last_grade_match(clean_line)
    if grade_match is None:
        return None

    grade = normalize_grade(grade_match.group(0))
    if grade is None:
        return None

    prefix = clean_line[: grade_match.start()].strip()
    student_id = _extract_student_id_from_prefix(prefix)
    if student_id is None:
        return None

    return ParsedGrade(
        student_id=student_id,
        student_name="",
        module=module,
        grade=grade,
        source_file=str(path),
        source_line=line_number,
    )


def _parse_cells(
    cells: list[str], module: str, path: Path, line_number: int
) -> ParsedGrade | None:
    normalized_cells = [cell.strip() for cell in cells if cell.strip()]
    if len(normalized_cells) < 2:
        return None

    grade_idx = _find_grade_cell(normalized_cells)
    if grade_idx is None:
        return None

    grade = normalize_grade(normalized_cells[grade_idx])
    if grade is None:
        return None

    id_idx = _find_student_id_cell(normalized_cells, grade_idx)
    if id_idx is None:
        return None

    student_id = clean_student_id(normalized_cells[id_idx])
    name_parts = [
        cell
        for idx, cell in enumerate(normalized_cells)
        if idx not in {id_idx, grade_idx}
        and not cell.isdigit()
        and _clean_key(cell) not in NOISE_WORDS
    ]
    student_name = " ".join(name_parts).strip()

    return ParsedGrade(
        student_id=student_id,
        student_name=student_name,
        module=module,
        grade=grade,
        source_file=str(path),
        source_line=line_number,
    )


def normalize_grade(value: str) -> str | None:
    """Return a canonical grade/status token, or None if the value is not a grade."""
    token = value.strip().upper()
    token = _normalize_dash_characters(token)
    token = re.sub(r"\s+", "", token)
    return token if token in KNOWN_GRADE_TOKENS else None


def normalize_grade_or_status(value: str) -> str | None:
    """Return a valid grade, known invalid status, or raw non-grade status."""
    cleaned = value.strip()
    if not cleaned:
        return None

    known = normalize_grade(cleaned)
    if known is not None:
        return known

    status = _normalize_dash_characters(cleaned)
    status = re.sub(r"\s+", " ", status).strip()
    return status.upper() if status else None


def clean_student_id(value: str) -> str:
    """Normalize obvious student-id artifacts without mapping between schemes."""
    student_id = re.sub(r"\s+", "", value.strip())
    for suffix in ("ICA", "IEE"):
        candidate = student_id[: -len(suffix)] if student_id.upper().endswith(suffix) else ""
        if candidate and _looks_like_student_id(candidate):
            return candidate
    return student_id


def _normalize_dash_characters(value: str) -> str:
    return value.replace("\u2212", "-").replace("\u2013", "-").replace("\u2014", "-")


def _looks_like_csv(path: Path, text: str) -> bool:
    return path.suffix.lower() in {".csv", ".tsv"} or any(
        delimiter in text[:2048] for delimiter in [",", "\t", ";", "|"]
    )


def _find_header_row(rows: list[list[str]]) -> int | None:
    for idx, row in enumerate(rows[:10]):
        normalized = [_normalize_header(cell) for cell in row]
        has_id = _find_id_column(normalized) is not None
        has_grade = _find_column(normalized, HEADER_GRADE_HINTS) is not None
        if has_id and has_grade:
            return idx
    return None


def _find_column(headers: list[str], hints: Iterable[str]) -> int | None:
    for idx, header in enumerate(headers):
        if any(hint in header for hint in hints):
            return idx
    return None


def _find_id_column(headers: list[str]) -> int | None:
    ranked_hints = (
        ("student id", "student no", "student number", "registration", "reg no"),
        ("index", "id"),
        ("number", "no"),
    )
    for hints in ranked_hints:
        for idx, header in enumerate(headers):
            if any(hint in header for hint in hints):
                return idx
    return None


def _find_grade_cell(cells: list[str]) -> int | None:
    for idx in range(len(cells) - 1, -1, -1):
        if normalize_grade(cells[idx]) is not None:
            return idx
    return None


def _find_last_grade_match(line: str) -> re.Match[str] | None:
    matches = list(
        re.finditer(
            rf"(?<![A-Z0-9]){GRADE_PATTERN}(?![A-Z0-9])",
            line,
            flags=re.IGNORECASE,
        )
    )
    return matches[-1] if matches else None


def _extract_student_id_from_prefix(prefix: str) -> str | None:
    cells = _split_pasted_line(prefix)
    for cell in cells:
        compact = cell.strip()
        if _looks_like_student_id(compact):
            return compact

    tokens = re.findall(r"[A-Za-z0-9][A-Za-z0-9/_-]*", prefix)
    for token in tokens:
        if _looks_like_student_id(token):
            return token

    numeric_candidates = [
        token for token in tokens if token.isdigit() and len(token) >= 5
    ]
    return numeric_candidates[0] if numeric_candidates else None


def _find_student_id_cell(cells: list[str], grade_idx: int) -> int | None:
    for idx, cell in enumerate(cells):
        if idx == grade_idx:
            continue
        if _looks_like_student_id(cell):
            return idx
    for idx, cell in enumerate(cells):
        if idx == grade_idx:
            continue
        if not cell.isdigit() and _clean_key(cell) not in NOISE_WORDS:
            return idx
    return None


def _looks_like_student_id(value: str) -> bool:
    token = value.strip()
    if not token or token.isdigit():
        return False
    has_digit = any(char.isdigit() for char in token)
    has_alpha = any(char.isalpha() for char in token)
    return has_digit and (has_alpha or "/" in token or "-" in token)


def _looks_like_noise_line(line: str) -> bool:
    key = _clean_key(line)
    if not key:
        return True
    words = key.split()
    return key in NOISE_WORDS or (
        any(word in words for word in ("student", "grade", "status"))
        and not any(char.isdigit() for char in line)
    )


def _split_pasted_line(line: str) -> list[str]:
    if "\t" in line:
        return [part.strip() for part in line.split("\t")]
    if "|" in line:
        return [part.strip() for part in line.split("|")]
    if "," in line:
        try:
            return [part.strip() for part in next(csv.reader([line]))]
        except csv.Error:
            pass
    parts = [part.strip() for part in re.split(r"\s{2,}", line) if part.strip()]
    return parts if len(parts) > 1 else line.split()


def _normalize_header(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", value.strip().lower()).strip()


def _clean_key(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", value.strip().lower()).strip()


def _pad_row(row: list[str], size: int) -> list[str]:
    if len(row) >= size:
        return row
    return row + [""] * (size - len(row))
