---
title: SPAR G2P Connect ID Account Mapper — Self-Service API Test Cases (Spreadsheet)
type: source
slug: source-gdrive-sheet-1oriwbf6yymgknvsvtelgucdgacaruri-uepocgovfde
sources:
  - gdrive/sheet-1ORiWbF6yYMgkNVsVTELGUCDGAcARUrI-UEPOcGovFdE.md
related:
  - entity-spar
tags:
  - spar
  - g2p-connect
  - account-mapper
  - api-testing
  - postman
  - self-service
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: b4cd624b28e43bcac008736361c7c7d87f05cedec9acf35648e225a3999d435d
source_urls:
  - >-
    https://docs.google.com/spreadsheets/d/1ORiWbF6yYMgkNVsVTELGUCDGAcARUrI-UEPOcGovFdE/edit
---
## Origin

Google Sheets spreadsheet (ID: `1ORiWbF6yYMgkNVsVTELGUCDGAcARUrI-UEPOcGovFdE`), sourced from Google Drive folder `1OyMyVC2sxCv1FjUxFptYAHPrCS_aRj5J`, fetched 2026-07-07. Original URL: https://docs.google.com/spreadsheets/d/1ORiWbF6yYMgkNVsVTELGUCDGAcARUrI-UEPOcGovFdE/edit

## Summary

This spreadsheet defines a Postman-based API test suite for the SPAR G2P Connect ID Account Mapper's self-service endpoints. It covers 25 test cases (SSAPI_01 through SSAPI_25) across five endpoint groups: DFSP level resolution, self-service CRUD operations (link/update/resolve/unlink), and authentication. The document also includes step-by-step instructions for importing a Postman collection and environment from a GitHub repository. Test cases span both happy-path and negative scenarios (invalid FA type, invalid strategy ID, missing fields, unauthorised access). Authentication via `/auth/getLoginProviderRedirect` is flagged as a prerequisite for profile and self-service endpoint tests.

## Key claims

- The API module under test is "SPAR G2P Connect ID Account Mapper" (self-service variant).
- There are 25 numbered test cases (SSAPI_01–SSAPI_25) covering the self-service API surface.
- `/dfsp/getLevels` and `/dfsp/getLevelValues` resolve hierarchical DFSP level structures; parent value (0–4) drives the level query.
- `/selfservice/test_strategy` validates FA structure for three FA types: bank account, mobile wallet, and email wallet.
- `/selfservice/link` tests include: valid link, invalid FA type, invalid strategy ID, missing fields, and duplicate mapping.
- `/selfservice/update` mirrors the link test matrix: valid, invalid FA type, invalid strategy ID, missing fields.
- `/selfservice/resolve` tests fetch-by-mapping-id and fetch-without-mapping-id-or-FA scenarios.
- `/selfservice/unlink` has a single test case.
- `/auth/profile` is tested with boolean parameter as false, true, empty, and in an unauthorised state.
- `/auth/getLoginProviderRedirect/{Id}` must be executed before profile and self-service endpoints — it is the authentication prerequisite.
- The collection is maintained in a GitHub repository and imported into Postman via raw URL.

## Terminology introduced

- **FA** — Financial Address; the account identifier being linked/resolved (bank account, mobile wallet, or email wallet).
- **FA type** — the category of financial address (bank account, mobile wallet, email wallet).
- **Strategy ID** — an identifier for a test/validation strategy used by `/selfservice/test_strategy` and referenced in link/update calls.
- **DFSP** — Digital Financial Service Provider; used here for a hierarchical level structure queried before self-service operations.
- **SSAPI_xx** — internal test case numbering scheme for this spreadsheet's self-service API tests.
- **Mapping ID** — the identifier assigned when an ID is linked to an FA via `/selfservice/link`.

## Cross-references

- SPAR (Social Payments Account Registry) — the parent system this account mapper belongs to.
- G2P Connect — the interoperability standard framing the ID-to-account mapping protocol.
- Postman — the API testing tool used to run this test suite.
- GitHub repository — hosts the Postman collection and environment JSON files (specific repo URL not provided in source).

## Notes for synthesis

- No source API link is provided in the spreadsheet header (the "API source link" row is blank) — the exact OpenAPI spec or repo for these endpoints is not identified in this document.
- SSAPI_03, SSAPI_04, and SSAPI_05 share the `/selfservice/test_strategy` endpoint but have no endpoint value repeated in the CSV (rows 04 and 05 leave the endpoint column blank) — this is a formatting convention, not missing data.
- The boolean parameter tested in `/auth/profile` (SSAPI_18–20) is not named in the source; its semantics are unknown without the API spec.
- The spreadsheet is a test-planning artifact, not a specification — it describes scenarios without expected responses or assertions, so confidence on API behaviour is medium rather than high.
