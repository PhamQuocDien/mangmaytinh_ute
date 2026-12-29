# V7 question bank rollout status

Branch: `phase1-question-bank-cleanup`

## Dataset
- Source records preserved: 621.
- Source package: `data/question-bank-v7-parts/part-001.txt` through `part-008.txt`.
- Audit report: `data/question-bank-v7-audit-report.json`.
- Source page reference index: `assets/sources/question-source-pages.json`.
- Diagram lookup manifest: `assets/sources/question-images-manifest-v1.json`.

## Review policy
- Moodle review answers are only promoted when the answer key maps to the parsed choices, the chapter is assigned, and a required diagram is available.
- Scanned 123doc annotations remain pending manual verification; red marks are not treated as authoritative keys.
- Exact duplicates remain in source history but are flagged by `duplicateOf` and excluded from practice/exam eligibility.
- The Ch4 UTEx variant of question 9 is excluded because none of the supplied choices is an unused host in the stated /28 subnet.
- The Moodle HTTPS service-port match was corrected from OCR 143 to TCP 443 after checking the source page image.
- The OCR token `tenet` was normalized to `Telnet`, preserving original source payload.

## Backend rollout
- The importer accepts raw concatenated JSON chunks, with legacy gzip/base64 fallback.
- It refuses an incomplete bank unless all 621 source records are present.
- Reviewed V7 import is ordered after legacy normalization/source-fidelity migrations so legacy logic cannot re-open a blocked record afterwards.
- Duplicate records are blocked from approval.

## Validation and deployment gate
Run `node scripts/validate-question-bank-v7.mjs` locally or inspect the GitHub Actions workflow `.github/workflows/validate-question-bank-v7.yml`.
Do not merge to `main` or deploy to Render until:
1. GitHub Actions validation passes.
2. Every mapped image path is backed by a real file under `assets/sources/question-images/`.
3. Admin review UI shows the audit note, duplicate link, source reference and cross-source verification.
4. A staging import is verified against MongoDB counts and representative answer grading.
