---
title: OpenG2P 1.1.0 Release Test Results (Spreadsheet)
type: source
slug: source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a
sources:
  - gdrive/sheet-1IfBrCoYBotCzyd-yQz-kCGlZrXll4qncZMIdH9XqS1A.md
related: []
tags:
  - testing
  - release
  - quality-assurance
  - 1.1.0
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: bfdf789d76fefc4f3590fd21d47350560c9aba5db2ce5b3e1ae90ee1bf7d4f3c
source_urls:
  - >-
    https://docs.google.com/spreadsheets/d/1IfBrCoYBotCzyd-yQz-kCGlZrXll4qncZMIdH9XqS1A/edit
---
## Origin

Google Sheets spreadsheet (ID: `1IfBrCoYBotCzyd-yQz-kCGlZrXll4qncZMIdH9XqS1A`) at https://docs.google.com/spreadsheets/d/1IfBrCoYBotCzyd-yQz-kCGlZrXll4qncZMIdH9XqS1A/edit, referenced from the OpenG2P 1.1.0 release notes at `gitbook/releases/previous-releases/1.1.0/release-notes.md`.

## Summary

This spreadsheet records the test execution results for the OpenG2P 1.1.0 release across seven modules: Registry, MTS Connectors, Program Management, Self Service Portal, Service Provider Portal, ODK, and Smart Scanner. It tracks 21 verified stories and 723 total test cases, broken down per story ID with pass, fail, and pending counts. Across all modules, 597 tests passed, 50 failed, and 76 remained pending at the time of release. MTS Connectors and Service Provider Portal achieved full pass rates (87/87 and 15/15 respectively), while Smart Scanner had all 49 tests in a pending state. The data serves as the formal quality gate evidence for the 1.1.0 release.

## Key claims

- Total of 21 stories were verified across all modules in the 1.1.0 release.
- 723 test cases were executed in total: 468 linked to specific stories, 255 without story links.
- Overall results: 597 pass, 50 fail, 76 pending.
- **Registry**: 2 stories, 222 test cases, 198 pass, 11 fail, 13 pending; story IDs OPENG2P-104 and G2P-155.
- **MTS Connectors**: 2 stories, 87 test cases, 87 pass, 0 fail, 0 pending; story IDs OPENG2P-41 and OPENG2P-42.
- **Program Management**: 9 stories, 220 test cases, 201 pass, 11 fail, 8 pending; story IDs include G2P-337, G2P-345, G2P-353, G2P-370, G2P-377, G2P-415, G2P-417, G2P-530, G2P-131.
- **Self Service Portal**: 8 stories, 217 test cases, 183 pass, 28 fail, 6 pending; story IDs include G2P-24, G2P-25, G2P-26, G2P-73, G2P-89, G2P-97, G2P-418, G2P-419.
- **Service Provider Portal**: 1 story, 15 test cases, 15 pass, 0 fail, 0 pending.
- **Smart Scanner**: 1 story, 49 test cases, 0 pass, 0 fail, 49 pending (G2P-165).
- **ODK**: column headers present in the spreadsheet but no summary row data recorded; no pass/fail counts available.

## Terminology introduced

- **Stories Verified** — the count of user stories (Jira story IDs) that were included in the test scope for a given module.
- **Test Cases with Stories** — test cases formally linked to a story ID.
- **Test Cases w/o Stories** — test cases executed without a corresponding story link.
- **Pending** — test cases that were planned or scripted but not yet executed at release time.

## Cross-references

- OpenG2P Registry module (story IDs OPENG2P-104, G2P-155)
- MTS Connector module (story IDs OPENG2P-41, OPENG2P-42)
- Program Management module (multiple G2P story IDs)
- Self Service Portal module
- Service Provider Portal module
- Smart Scanner module (G2P-165)
- ODK (referenced in column headers only)
- OpenG2P 1.1.0 release notes

## Notes for synthesis

- ODK is listed as a column in the spreadsheet but has no summary row, meaning no aggregate test counts are available for it from this source.
- Smart Scanner's 49 pending tests with zero pass/fail suggests the test suite was written but not executed before release; this may warrant a note in entity pages for Smart Scanner about test maturity at 1.1.0.
- The distinction between test cases "with stories" and "without stories" is meaningful for traceability; the Registry module has a notably high proportion of untraceable tests (189 of 222).
