# SLTC Batch GPA Pipeline

This pipeline turns five raw semester grade sheets into normalized tables, a curated master table, eligible GPA results, rankings, and summary reports.

## Folder Layout

```text
raw_text/  Put the five original pasted grade sheets here.
raw/       Optional alternate folder for cleaned CSV, TSV, text, or XLSX inputs.
staging/   Normalized long-form parser output.
curated/   Master table and eligible GPA table.
reports/   Ranking, exclusion, distribution, and summary files.
```

## Expected Input

Place one pasted text file per module in `raw_text/`. Filenames can be flexible, but should include recognizable module words, for example:

```text
raw_text/human_factors.txt
raw_text/project_management.txt
raw_text/information_security.txt
raw_text/probability_statistics.txt
raw_text/cloud_computing_fundamentals.txt
```

The raw-text parser extracts only `student_id` and `grade`. It ignores names, serial numbers, headers, and other copied table text when possible.

Supported pasted rows include formats like:

```text
IT210001  Jane Perera  A-
1  IT210002  Kamal Silva  ICA
IT210003,Asha Silva,B+
```

Excel, CSV, and TSV input are also accepted. Excel files are parsed automatically from header rows such as `Student ID` / `Registration Number` and `Grade` / `Provisional Grade`. If you want header-based parsing for CSV/TSV with names preserved, run with `--no-raw-text`. Header-based input works best with columns similar to:

```csv
Student ID,Student Name,Grade
IT210001,Jane Perera,A-
IT210002,Kamal Silva,ICA
```

Pasted text input is also supported when each student is on one line and the final grade/status is present:

```text
IT210001  Jane Perera  A-
IT210002  Kamal Silva  ICA
```

If your filenames are unusual, pass explicit mappings with `--module-file`.

## Run

From the project root:

```powershell
python -m gpa_pipeline --input-dir raw_text --output-root .
```

Because `raw_text` is now the default input folder, this is equivalent:

```powershell
python -m gpa_pipeline
```

If the `python` command on Windows opens the Store or fails, use a real Python installation or the bundled Codex runtime:

```powershell
& "C:\Users\ASUS\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" -m gpa_pipeline --input-dir raw_text --output-root .
```

Explicit file mapping example:

```powershell
python -m gpa_pipeline.cli `
  --module-file "Human Factors in Computer Systems=raw_text/hf_sheet.txt" `
  --module-file "Project Management=raw_text/pm_sheet.txt" `
  --module-file "Information Security=raw_text/security.txt" `
  --module-file "Probability & Statistics=raw_text/prob_stats.txt" `
  --module-file "Cloud Computing Fundamentals=raw_text/cloud.txt"
```

Excel file mapping example using your current Downloads files:

```powershell
python -m gpa_pipeline --output-root . `
  --module-file "Human Factors in Computer Systems=C:\Users\ASUS\Downloads\CCS2311_Human_Factors_Combined_Grades.xlsx" `
  --module-file "Project Management=C:\Users\ASUS\Downloads\CCS2313_Project_Management_Combined.xlsx" `
  --module-file "Information Security=C:\Users\ASUS\Downloads\CCS1306_Information_Security_Grades.xlsx" `
  --module-file "Probability & Statistics=C:\Users\ASUS\Downloads\SMA2306_Probability_Statistics_Grades.xlsx" `
  --module-file "Cloud Computing Fundamentals=C:\Users\ASUS\Downloads\CCS2302_Cloud_Computing_Grades.xlsx"
```

## Outputs

- `staging/extracted_student_grades.csv`
- `staging/extracted_student_grades.json`
- `staging/normalized_grades.csv`
- `staging/normalized_grades.json`
- `curated/master_all_students.csv`
- `curated/master_all_students.json`
- `curated/eligible_students.csv`
- `curated/eligible_students.json`
- `reports/ranking.csv`
- `reports/ranking.json`
- `reports/excluded_students.csv`
- `reports/excluded_students.json`
- `reports/gpa_distribution.csv`
- `reports/gpa_distribution.json`
- `reports/summary.json`

## Pipeline Logic

1. Parse each raw pasted module file into extracted rows: student ID, module, grade/status, source file, and source line.
2. Normalize grades and invalid statuses. Valid GPA grades are mapped using the provided grade points. Invalid statuses are `-`, `IEE`, and `ICA`.
3. Pivot the staging rows into a master table with one row per student and one grade column per module.
4. Exclude any student with a missing module grade or any invalid status in any module.
5. Compute semester GPA only for eligible students. Since all five modules are 3 credits, GPA is the average grade point across the five modules.
6. Sort eligible students by GPA descending and produce ranking, distribution, and summary reports.

The pipeline does not guess missing grades. Conflicting duplicate grades for the same student in the same module stop the run so the raw source can be corrected.

## Security Notes

- XLSX files are preflighted before parsing with size, worksheet, row, column, zip-entry, decompression-ratio, and XML entity/doctype checks.
- CSV exports escape formula-like text cells to reduce spreadsheet formula injection risk when reports are opened in Excel or similar tools.
- JSON exports keep exact values for machine-readable downstream use.
