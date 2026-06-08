from __future__ import annotations

import csv
import tempfile
import unittest
import zipfile
from pathlib import Path

from gpa_pipeline.config import ParsedGrade
from gpa_pipeline.parser import parse_excel_module_file
from gpa_pipeline.pipeline import _write_csv, run_pipeline


class GpaPipelineSecurityTests(unittest.TestCase):
    def test_xlsx_preflight_rejects_xml_entities(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            workbook = Path(tmp) / "malicious.xlsx"
            with zipfile.ZipFile(workbook, "w") as archive:
                archive.writestr("[Content_Types].xml", "<Types></Types>")
                archive.writestr(
                    "xl/workbook.xml",
                    '<!DOCTYPE x [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><workbook>&xxe;</workbook>',
                )

            with self.assertRaisesRegex(ValueError, "XML entity declarations"):
                parse_excel_module_file(workbook, "Project Management")

    def test_csv_writer_escapes_formula_like_cells(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp) / "report.csv"
            _write_csv(
                output,
                [
                    {
                        "student_id": "=cmd|' /C calc'!A0",
                        "grade": "-AB-",
                        "semester_gpa": "3.500",
                    }
                ],
            )

            with output.open(encoding="utf-8", newline="") as handle:
                row = next(csv.DictReader(handle))

        self.assertTrue(row["student_id"].startswith("'="))
        self.assertEqual(row["grade"], "'-AB-")
        self.assertEqual(row["semester_gpa"], "3.500")

    def test_pipeline_still_computes_valid_gpa_after_hardening(self) -> None:
        records = [
            ParsedGrade("IT001", "", "Human Factors in Computer Systems", "A", "hf.txt", 1),
            ParsedGrade("IT001", "", "Project Management", "B+", "pm.txt", 1),
            ParsedGrade("IT001", "", "Information Security", "A-", "is.txt", 1),
            ParsedGrade("IT001", "", "Probability & Statistics", "B", "ps.txt", 1),
            ParsedGrade("IT001", "", "Cloud Computing Fundamentals", "A", "cc.txt", 1),
            ParsedGrade("=BAD", "", "Human Factors in Computer Systems", "A", "hf.txt", 2),
        ]

        with tempfile.TemporaryDirectory() as tmp:
            summary = run_pipeline(records, Path(tmp))

        self.assertEqual(summary["eligible_students"], 1)
        self.assertEqual(summary["excluded_students"], 1)
        self.assertEqual(summary["top_10_gpa_students"][0]["student_id"], "IT001")


if __name__ == "__main__":
    unittest.main()
