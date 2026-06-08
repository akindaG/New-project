"""Command-line entry point for SLTC batch GPA analysis."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from .config import MODULES
from .parser import discover_module_files, extract_student_grades_from_text, parse_module_file
from .pipeline import run_pipeline


def main() -> None:
    args = _parse_args()
    input_dir = args.input_dir.resolve()
    output_root = args.output_root.resolve()

    if not input_dir.exists():
        raise SystemExit(f"Input directory does not exist: {input_dir}")

    module_files = discover_module_files(input_dir)
    module_files.update(_parse_explicit_module_files(args.module_file))

    missing_modules = [module for module in MODULES if module not in module_files]
    if missing_modules:
        raise SystemExit(
            "Missing grade sheet files for these modules:\n"
            + "\n".join(f"- {module}" for module in missing_modules)
            + "\n\nEither rename files so their module names are recognizable, "
            "or pass --module-file \"Module Name=path/to/file.csv\"."
        )

    if args.raw_text:
        records = []
        for module in MODULES:
            path = module_files[module]
            if path.suffix.lower() == ".xlsx":
                records.extend(parse_module_file(path, module))
            else:
                records.extend(extract_student_grades_from_text(path, module))
    else:
        records = []
        for module in MODULES:
            records.extend(parse_module_file(module_files[module], module))
    if not records:
        raise SystemExit("No grade records were parsed. Check the raw input format.")

    summary = run_pipeline(records, output_root)
    print(json.dumps(summary, indent=2))


def _parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Parse SLTC module grade sheets and compute semester GPA rankings."
    )
    parser.add_argument(
        "--input-dir",
        type=Path,
        default=Path("raw_text"),
        help="Directory containing one pasted text, CSV, or TSV file per module.",
    )
    parser.add_argument(
        "--output-root",
        type=Path,
        default=Path("."),
        help="Directory where staging, curated, and reports outputs are written.",
    )
    parser.add_argument(
        "--module-file",
        action="append",
        default=[],
        metavar="MODULE=PATH",
        help=(
            "Explicit module-to-file mapping. Use this when filenames do not contain "
            "recognizable module names. Can be repeated."
        ),
    )
    parser.add_argument(
        "--raw-text",
        action=argparse.BooleanOptionalAction,
        default=True,
        help="Extract only student_id and grade/status from pasted text lines.",
    )
    return parser.parse_args()


def _parse_explicit_module_files(values: list[str]) -> dict[str, Path]:
    mapping: dict[str, Path] = {}
    for value in values:
        if "=" not in value:
            raise SystemExit(f"Invalid --module-file value, expected MODULE=PATH: {value}")
        module, file_path = value.split("=", 1)
        module = module.strip()
        if module not in MODULES:
            raise SystemExit(
                f"Unknown module in --module-file: {module}\n"
                "Expected one of:\n"
                + "\n".join(f"- {expected}" for expected in MODULES)
            )
        path = Path(file_path.strip())
        if not path.exists():
            raise SystemExit(f"Module file does not exist: {path}")
        mapping[module] = path
    return mapping


if __name__ == "__main__":
    main()
