---
title: ID Generator Service — Testing
type: source
slug: source-gitbook-platform-platform-services-id-generator-testing
sources:
  - gitbook/platform/platform-services/id-generator/testing.md
related:
  - entity-id-generator
tags:
  - id-generator
  - testing
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 9f2c19225068b8f33b27716d51afd0c8496c948c18ad17cef765cabe3fd5791a
source_urls:
  - https://docs.openg2p.org/platform/platform-services/id-generator/testing
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/testing.md`, describing the test plan for the OpenG2P ID Generator service.

## Summary

The ID Generator service is tested exclusively via API-level integration tests executed against a running service instance — no unit tests or mocks. Tests are organised into five ordered categories: API contract, filters, exhaustive (draining smallest ID types to verify uniqueness), exhaustion (verifying correct error codes post-drain), and performance (response-time percentiles). The test framework auto-discovers ID type names and lengths from the live service's config endpoint at session start, avoiding any hardcoded assumptions. A canonical human-readable inventory of all test cases is maintained in [`tests/test_cases.yaml`](https://github.com/OpenG2P/id-generator/blob/main/tests/test_cases.yaml) in the repository.

## Key claims

- All tests are API-level integration tests; no unit tests or mocking exist.
- Five test categories run in order: `api_contract`, `filters`, `exhaustive`, `exhaustion`, `performance`.
- Tests use a `--base-url` flag and can target local or remote deployments.
- ID type names and lengths are auto-discovered via `GET /v1/idgenerator/config` at session start; nothing is hardcoded.
- The two smallest ID types (by `id_length`) are used for exhaustive/exhaustion tests; the largest is used for performance tests.
- Running exhaustive tests fully consumes the two smallest ID types — their tables must be dropped and the service restarted to re-run.
- HTML reports include service version, git commit, build time, target URL, and UTC run timestamp (sourced from `GET /v1/idgenerator/version`).
- The test stack uses pytest, httpx (async), pytest-asyncio, pytest-html, pytest-ordering, and pytest-metadata.
- A complete test case inventory is maintained in [`tests/test_cases.yaml`](https://github.com/OpenG2P/id-generator/blob/main/tests/test_cases.yaml) in the `OpenG2P/id-generator` GitHub repository.

## Terminology introduced

- `exhaustive` tests — drain all IDs from small ID types to verify uniqueness guarantees
- `exhaustion` tests — verify the service emits correct `IDG-002` error codes after an ID space is fully consumed
- `api_contract` tests — validate response envelope shape, HTTP status codes, error codes, and OpenAPI conformance
- `performance` tests — measure response time at p50, p95, p99 percentiles

## Cross-references

- ID Generator service (OpenG2P platform service)
- [`tests/test_cases.yaml`](https://github.com/OpenG2P/id-generator/blob/main/tests/test_cases.yaml) in the `OpenG2P/id-generator` repository

## Notes for synthesis

The `IDG-002` error code mentioned under exhaustion tests is specific vocabulary for the ID Generator — worth capturing in the glossary if an entity page for the ID Generator service is produced. The auto-discovery pattern (fetching config at session start rather than hardcoding) is a notable design choice that keeps tests resilient to configuration changes.
