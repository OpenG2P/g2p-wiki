---
title: OpenG2P 1.1.0 Release Test Results Tracker (Spreadsheet)
type: source
slug: source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a
sources:
  - gdrive/sheet-1IfBrCoYBotCzyd-yQz-kCGlZrXll4qncZMIdH9XqS1A.md
related: []
tags:
  - release
  - testing
  - qa
  - 1.1.0
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: bfdf789d76fefc4f3590fd21d47350560c9aba5db2ce5b3e1ae90ee1bf7d4f3c
source_urls:
  - >-
    https://docs.google.com/spreadsheets/d/1IfBrCoYBotCzyd-yQz-kCGlZrXll4qncZMIdH9XqS1A/edit
---
## Origin

Google Drive spreadsheet (ID: `1IfBrCoYBotCzyd-yQz-kCGlZrXll4qncZMIdH9XqS1A`) referenced from `gitbook/releases/previous-releases/1.1.0/release-notes.md`; original at https://docs.google.com/spreadsheets/d/1IfBrCoYBotCzyd-yQz-kCGlZrXll4qncZMIdH9XqS1A/edit.

## Summary

This spreadsheet is the QA test-execution tracker for the OpenG2P 1.1.0 release. It records test case counts, pass/fail/pending results, and linked story IDs across seven modules: Registry, MTS Connectors, Program Management, Self Service Portal, Service Provider Portal, ODK (no story IDs present in the captured data), and Smart Scanner. Across 21 verified stories and 723 total test cases, 597 passed, 50 failed, and 76 remained pending at the time of capture. Smart Scanner carried all 49 of its test cases as pending (0 pass, 0 fail), indicating that module's testing was not yet complete when this snapshot was taken.

## Key claims

- Total test suite for 1.1.0: 723 test cases across 21 stories; 597 pass (82.6%), 50 fail (6.9%), 76 pending (10.5%).
- Registry module: 2 stories (OPENG2P-104, G2P-155), 222 test cases, 198 pass, 11 fail, 13 pending. High proportion of cases (189/222) had no associated story.
- MTS Connectors: 2 stories (OPENG2P-41, OPENG2P-42), 87 test cases — all 87 passed, 0 failures.
- Program Management: 9 stories (G2P-337, G2P-345, G2P-353, G2P-370, G2P-377, G2P-415, G2P-417, G2P-530, G2P-131), 220 test cases, 201 pass, 11 fail, 8 pending.
- Self Service Portal: 8 stories (G2P-24, G2P-25, G2P-26, G2P-73, G2P-89, G2P-97, G2P-418, G2P-419), 217 test cases — all with story coverage; 183 pass, 28 fail, 6 pending (highest failure count among modules).
- Service Provider Portal: 1 story, 15 test cases — all 15 passed.
- Smart Scanner: 1 story (G2P-165), 49 test cases — all 49 pending, none executed.
- Test cases are split into those mapped to a story ("With Stories") and those without ("w/o Stories"); 468 had story coverage, 255 did not.

## Terminology introduced

- **Story** — a Jira-style user story (prefixed `OPENG2P-` or `G2P-`) used to group related test cases for a release.
- **Pending** — test cases recorded in the suite but not yet executed (distinct from failing).
- **w/o Stories** — test cases that exist in the suite but are not linked to any story ID.

## Cross-references

- Registry module (OpenG2P Social Registry / Gen2 Registry)
- MTS Connectors (Machine-to-machine / Mapper Transformation Service connectors)
- Program Management module
- Self Service Portal
- Service Provider Portal
- Smart Scanner
- OpenG2P 1.1.0 release notes

## Notes for synthesis

- The ODK column header appears in the spreadsheet structure but no story IDs or test results are populated for it in the captured data — ODK may have been out of scope or omitted from this snapshot.
- Smart Scanner's 100% pending status suggests either late-stage addition to the release or a blocked testing environment; the release notes should be cross-checked to confirm whether Smart Scanner shipped in 1.1.0.
- The large number of Registry test cases without story coverage (189/222) may indicate legacy or regression tests not tracked in the issue tracker.
- Self Service Portal had the highest absolute failure count (28), worth flagging when synthesising release quality notes for 1.1.0.
