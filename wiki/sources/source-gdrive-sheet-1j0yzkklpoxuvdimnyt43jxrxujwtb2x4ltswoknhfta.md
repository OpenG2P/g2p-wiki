---
title: SPAR Account Mapper API Functional Test Cases (Spreadsheet)
type: source
slug: source-gdrive-sheet-1j0yzkklpoxuvdimnyt43jxrxujwtb2x4ltswoknhfta
sources:
  - gdrive/sheet-1j0YZkklpOxUvDimNyT43JXRxUjWTb2X4ltsWOKnHfTA.md
related:
  - entity-spar
tags:
  - spar
  - account-mapper
  - functional-testing
  - postman
  - api-testing
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 5c6f1a6cd636bba581469e951982ee5cc8fe8a6f05414ec05e6222c7e55069dd
source_urls:
  - >-
    https://docs.google.com/spreadsheets/d/1j0YZkklpOxUvDimNyT43JXRxUjWTb2X4ltsWOKnHfTA/edit
---
## Origin

Google Sheets spreadsheet (ID: `1j0YZkklpOxUvDimNyT43JXRxUjWTb2X4ltsWOKnHfTA`), sourced from Google Drive folder `1F26WRAecf3Uqfen7xPWuHWMYhpJkzRtC`; original at https://docs.google.com/spreadsheets/d/1j0YZkklpOxUvDimNyT43JXRxUjWTb2X4ltsWOKnHfTA/edit. References the functional test suite at https://github.com/OpenG2P/openg2p-spar-mapper-test/tree/develop/functional-test.

## Summary

This spreadsheet enumerates the functional test cases for the SPAR Account Mapper API module. It covers 92 test scenarios (AM_001–AM_092) across four operations — link, resolve (fetch FA), update, and unlink — each offered in both synchronous (`mapper/sync/*`) and asynchronous (`mapper/async/*`) variants. The sheet also provides step-by-step Postman setup instructions: how to import the collection and environment from GitHub, and how to configure a mock server for use with async API calls that require a `sender_uri` callback.

## Key claims

- The SPAR Account Mapper exposes eight endpoint groups: `mapper/sync/link`, `mapper/sync/resolve`, `mapper/sync/update`, `mapper/sync/unlink`, `mapper/async/link`, `mapper/async/resolve`, `mapper/async/update`, `mapper/async/unlink`.
- Each operation has both a synchronous and asynchronous variant; the async variant requires a `sender_uri` field in the request body pointing to a callback (mock server) URL.
- Test scenarios distinguish success cases (labeled `(S)`) from non-success/negative cases (labeled `(NS)`).
- Standard negative test categories across all operations include: invalid sender ID, invalid JWT payload (mismatch with request body), invalid action value, empty ID, empty FA, and (for link) already-mapped ID.
- Non-success (`NS`) scenarios for sync operations note 100-record request bodies, implying bulk-operation testing at that scale.
- The Postman collection and environment files are stored in the GitHub repository and are imported via raw URL.
- Async API mock server configuration requires copying the mock server URL into the `sender_uri` field of the async request body.

## Terminology introduced

- **FA (Financial Address)** — the account identifier being mapped to a beneficiary ID within SPAR Account Mapper.
- **sender_uri** — callback URL field in async API request bodies; used to receive the async response via a mock server during testing.
- **`(S)` / `(NS)`** — test-case suffix notation: `(S)` = success / expected-pass scenario; `(NS)` = non-success / negative scenario.
- **mapper/sync/** and **mapper/async/** — URL prefix namespaces distinguishing synchronous from asynchronous variants of Account Mapper operations.

## Cross-references

- SPAR Account Mapper module (openg2p-spar-mapper-test repository, develop branch)
- SPAR (Social Protection Account Registry) — the broader system this mapper belongs to
- Postman — used as the API testing client
- JWT — used for sender authentication in requests

## Notes for synthesis

- The spreadsheet is purely a test-case catalogue; it does not describe request/response schemas or authentication mechanisms in depth — those must be sourced from the API spec or the Postman collection itself.
- The distinction between `(S)` and `(NS)` is consistent but informal; the sheet does not define expected HTTP status codes or assertion criteria — that detail lives in the Postman collection JSON.
- Some `Note` column entries appear misaligned with their rows (e.g., the note "It will unlink a single id with an fa if those are linked" appears on AM_019 which is a resolve/fetch scenario); this may be a copy-paste error in the original sheet and should be flagged if the test collection is ever formally documented.
- No information about authentication token generation, environment variable values, or base URL configuration is included — the Postman environment JSON (not ingested here) would carry those details.
