---
title: SPAR Account Mapper API Functional Test Cases (Spreadsheet)
type: source
slug: source-gdrive-sheet-1iw33x00sefw1eij5mcb9w0ran627fwv5ejmrv6mwo2u
sources:
  - gdrive/sheet-1IW33X00sEfW1eij5Mcb9w0RAn627FWv5eJMrv6mWo2U.md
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
source_hash: 9c427eeb31b02fb4b80abf7f064bf810836eabb0aabb8032b703c7aca542a0d6
source_urls:
  - >-
    https://docs.google.com/spreadsheets/d/1IW33X00sEfW1eij5Mcb9w0RAn627FWv5eJMrv6mWo2U/edit
---
## Origin

Google Sheets spreadsheet (ID: 1IW33X00sEfW1eij5Mcb9w0RAn627FWv5eJMrv6mWo2U) fetched from Google Drive on 2026-07-07; source repository linked within the sheet is https://github.com/OpenG2P/openg2p-spar-mapper-test/tree/develop/functional-test.

## Summary

This spreadsheet documents the functional test case catalogue for the SPAR Account Mapper API module. It covers 48 numbered test scenarios (AM_001–AM_048) across four operations — link, resolve, update, and unlink — each available in both synchronous (`mapper/sync/*`) and asynchronous (`mapper/async/*`) variants. Each test case specifies the endpoint, scenario name, and any relevant notes such as batch size (100 records) or required request-body fields. The sheet also provides step-by-step instructions for importing the Postman collection and environment from the GitHub repository and for setting up a Postman mock server to handle callback URIs used by the async API calls.

## Key claims

- The Account Mapper exposes eight endpoints: `mapper/sync/link`, `mapper/sync/resolve`, `mapper/sync/update`, `mapper/sync/unlink`, and their `mapper/async/*` counterparts.
- Each operation is tested for: single-record happy path, bulk (100-record) happy path, invalid action, invalid ID, empty financial address (fa) with valid ID, empty ID with valid fa, and (for link/async link) already-mapped ID.
- Async API calls require a `sender_uri` field in the request body that is pointed at a mock server URL to receive callbacks.
- The functional test collection and environment are stored as Postman JSON files in the GitHub repository `openg2p-spar-mapper-test` under the `develop` branch.
- Test case AM_013 / AM_037 (sync and async update) note that FA details must be provided in the request body for update operations.

## Terminology introduced

- **fa** — financial address; the payment destination identifier being linked to or resolved from an ID.
- **mapper/sync/** — synchronous endpoint group for Account Mapper operations; response is returned in the same call.
- **mapper/async/** — asynchronous endpoint group; result is delivered via a callback to the `sender_uri`.
- **sender_uri** — request-body field in async calls specifying the callback URL (populated with a Postman mock server URL during testing).
- **AM_xxx** — test case identifier prefix for Account Mapper functional tests.

## Cross-references

- SPAR Account Mapper service (openg2p-spar-mapper-test repository)
- Postman (used as the test runner and mock server host)
- SPAR (Social Payments Account Registry) platform

## Notes for synthesis

- The spreadsheet contains setup instructions (Postman import and mock server configuration) alongside the test catalogue; these are procedural and do not describe the API contract itself.
- No authentication or authorisation details are captured in the test cases — it is unclear whether the Postman collection handles auth headers.
- The distinction between sync and async test scenarios is structural (endpoint prefix) but the failure-mode coverage is symmetric, suggesting the underlying mapper logic is shared.
- No version or release tag is referenced; the source repository branch is `develop`, so these cases reflect in-progress state.
