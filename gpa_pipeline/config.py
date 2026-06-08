"""Shared configuration for the GPA pipeline."""

from __future__ import annotations

from dataclasses import dataclass


MODULES = [
    "Human Factors in Computer Systems",
    "Project Management",
    "Information Security",
    "Probability & Statistics",
    "Cloud Computing Fundamentals",
]

MODULE_ALIASES = {
    "Human Factors in Computer Systems": [
        "human factors",
        "human_factors",
        "human-factors",
        "hfcs",
    ],
    "Project Management": [
        "project management",
        "project_management",
        "project-management",
        "pm",
    ],
    "Information Security": [
        "information security",
        "information_security",
        "information-security",
        "infosec",
    ],
    "Probability & Statistics": [
        "probability statistics",
        "probability_statistics",
        "probability-statistics",
        "probability & statistics",
        "probability and statistics",
        "statistics",
    ],
    "Cloud Computing Fundamentals": [
        "cloud computing fundamentals",
        "cloud_computing_fundamentals",
        "cloud-computing-fundamentals",
        "cloud computing",
        "ccf",
    ],
}

GRADE_POINTS = {
    "A+": 4.0,
    "A": 4.0,
    "A-": 3.7,
    "B+": 3.3,
    "B": 3.0,
    "B-": 2.7,
    "C+": 2.3,
    "C": 2.0,
    "C-": 1.7,
    "D+": 1.3,
    "D": 1.0,
    "E": 0.0,
}

INVALID_STATUSES = {"-", "IEE", "ICA"}
KNOWN_GRADE_TOKENS = set(GRADE_POINTS) | INVALID_STATUSES

MAX_INPUT_FILE_BYTES = 25 * 1024 * 1024
MAX_XLSX_ENTRY_BYTES = 10 * 1024 * 1024
MAX_XLSX_TOTAL_UNCOMPRESSED_BYTES = 75 * 1024 * 1024
MAX_XLSX_ENTRIES = 512
MAX_XLSX_COMPRESSION_RATIO = 100
MAX_EXCEL_WORKSHEETS = 20
MAX_EXCEL_ROWS = 10000
MAX_EXCEL_COLUMNS = 100


@dataclass(frozen=True)
class ParsedGrade:
    student_id: str
    student_name: str
    module: str
    grade: str
    source_file: str
    source_line: int

    @property
    def grade_point(self) -> float | None:
        return GRADE_POINTS.get(self.grade)
