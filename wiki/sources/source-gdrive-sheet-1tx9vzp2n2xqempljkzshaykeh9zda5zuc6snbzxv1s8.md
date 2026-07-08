---
title: >-
  SPAR Test Execution Summary (Sheet
  1tX9Vzp2N2XQEmpLjkzShAykEh9ZDA5zUc6SNbZxV1s8)
type: source
slug: source-gdrive-sheet-1tx9vzp2n2xqempljkzshaykeh9zda5zuc6snbzxv1s8
sources:
  - gdrive/sheet-1tX9Vzp2N2XQEmpLjkzShAykEh9ZDA5zUc6SNbZxV1s8.md
related:
  - entity-spar
tags:
  - spar
  - testing
  - release-notes
  - qa
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 19333375704f2ac35f9c3e21a29f7a4e9297405d595c974618489c2f7a924b12
source_urls:
  - >-
    https://docs.google.com/spreadsheets/d/1tX9Vzp2N2XQEmpLjkzShAykEh9ZDA5zUc6SNbZxV1s8/edit
---
## Origin

Google Sheets spreadsheet (ID: 1tX9Vzp2N2XQEmpLjkzShAykEh9ZDA5zUc6SNbZxV1s8) referenced from `gitbook/spar/releases/release-notes.md` and stored in Drive folder 1fofKFfn7yMeDvsIVq-0btJOYaq4vC7VA; source URL: https://docs.google.com/spreadsheets/d/1tX9Vzp2N2XQEmpLjkzShAykEh9ZDA5zUc6SNbZxV1s8/edit

## Summary

This spreadsheet contains a QA test execution summary for three SPAR sub-modules. It records the number of test cases executed, errors raised, errors fixed/retested/closed, and errors carried over to the backlog for each sub-module. The data covers openg2p-spar-mapper-api (44 cases, 3 errors, 1 fixed, 2 in backlog), openg2p-spar-self-service-api (39 cases, 6 errors, none closed), and openg2p-spar-self-service-ui (94 cases, 5 errors, none closed). It is linked from SPAR release notes, indicating it tracks quality metrics for a specific release cycle.

## Key claims

- `openg2p-spar-mapper-api` had 44 test cases executed, 3 errors raised, 1 fixed/closed, and 2 carried to backlog.
- `openg2p-spar-self-service-api` had 39 test cases executed, 6 errors raised, 0 fixed/closed, and 0 carried to backlog (discrepancy: 6 errors raised but none closed or carried over).
- `openg2p-spar-self-service-ui` had 94 test cases executed, 5 errors raised, 0 fixed/closed, and 0 carried to backlog (same discrepancy pattern as self-service-api).
- The UI sub-module had the highest test case count (94), suggesting broader functional surface coverage in QA.

## Terminology introduced

- **Sub-Module** — individual SPAR component under test (mapper-api, self-service-api, self-service-ui).
- **Errors Carried over to Backlog** — defects not resolved within the release cycle, deferred for future work.

## Cross-references

- SPAR (Social Payments Account Registry) — the product these sub-modules belong to.
- openg2p-spar-mapper-api — SPAR sub-module for financial address mapping API.
- openg2p-spar-self-service-api — SPAR sub-module for beneficiary self-service API.
- openg2p-spar-self-service-ui — SPAR sub-module for beneficiary self-service user interface.
- SPAR release notes (`gitbook/spar/releases/release-notes.md`) — the document that references this sheet.

## Notes for synthesis

- The self-service-api and self-service-ui rows show 0 errors fixed and 0 carried to backlog despite non-zero errors raised; this is internally inconsistent and may indicate the sheet was captured mid-cycle or the columns were not fully populated.
- No release version or date is embedded in the spreadsheet itself; the release context must be inferred from the referencing release-notes page.
- This sheet provides only aggregate counts, not individual defect descriptions or severity levels.
