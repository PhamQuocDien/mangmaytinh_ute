# V7 question bank self-review

Branch: `phase1-question-bank-cleanup`

## Result
- Original source records preserved: **621**.
- Approved and exam-eligible: **473** (167 from scanned exam sets; 306 from Moodle review).
- Pending review: **148**.
- Figure/image-dependent questions held: **63**.
- Duplicate records retained for tracing but excluded: **27**.
- Chapter unassigned: **19**.
- Scan option lists reconstructed from the original raw text: **43**.

## Approval policy
A question is approved only when the prompt is clear, its chapter is assigned, the answer maps to the recovered options or supported short-answer/matching format, no option text is duplicated, and no required figure is missing. Answers derived from scanned exams are marked as independently reviewed, not described as official answer keys.

## Corrections
Recovered horizontal answer choices; corrected shared-folder and NTFS permission keys; corrected the hidden share path; fixed the two valid usable host addresses for `192.168.20.19/28`; converted questions asking for two selections to multiple-select; corrected HTTPS to port **443**. The broken DHCP choice question and invalid Ch4 UTEx `/28` gateway variant remain locked.

## Import and rollout
The backend importer reads raw JSON chunks first with legacy gzip/base64 fallback, requires exactly 621 unique records, and imports only eligible approved questions. It checks image files and holds image-dependent questions when source binaries are missing. Import is ordered after legacy source restoration so the reviewed V7 bank is final.

No MongoDB staging import, Render deployment or merge to `main` has been performed.