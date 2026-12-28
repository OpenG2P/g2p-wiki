---
title: ID Generator Service — Testing
type: source
slug: source-gitbook-platform-platform-services-id-generator-testing
sources:
  - gitbook/platform/platform-services/id-generator/testing.md
related: []
tags:
  - id-generator
  - testing
  - platform-services
  - integration-tests
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 7df851f20494485341293b4f9b3ef41f2d4efdc4bf49f4530fcb4629966dd01b
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/id-generator/testing'
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/testing.md`, part of the OpenG2P platform services section covering the ID Generator.

## Summary

This page documents the test plan for the ID Generator service. Tests are predominantly API-level integration tests executed against a live service instance (local or remote), with a small unit-test subset that runs without a running service. The suite is organised into six ordered phases covering unit logic, API contract, filter validation, exhaustive ID draining, exhaustion-error behaviour, and performance percentiles. Tests auto-discover ID type names and lengths from the service's config endpoint at session start, so no ID type names are hardcoded. The HTML report captures service version, git commit, build time, target URL, and per-test results.

## Key claims

- Majority of tests are **API-level integration tests** that exercise the real HTTP API end-to-end with no mocking.
- There are **59 tests** in total; full listing is in a companion page (`test-cases.md`).
- Six ordered test categories: unit (phase 0), api_contract (phase 1), filters (phase 2), exhaustive (phase 3), exhaustion (phase 4), performance (phase 5).
- Tests use **pytest markers** (`unit`, `api_contract`, `filters`, `exhaustive`, `exhaustion`, `performance`) to select subsets.
- **Auto-discovery**: at session start the framework fetches `GET /v1/idgenerator/config`, sorts ID types by `id_length`, and assigns roles (two smallest for exhaustive/exhaustion, largest for performance) — no hardcoded names.
- Service must have **at least three ID types** configured for the full suite to function.
- **Exhaustive tests are destructive**: they drain all IDs from the two smallest ID types; those types become fully consumed and must be dropped and recreated before re-running.
- Three tests are conditionally or unconditionally skipped: FLT-010/FLT-011 (skipped when the longest type has fewer than 11 digits), FLT-012 (always skipped — restricted-numbers configuration not set up in tests).
- `tests/helpers/` contains an **independent re-implementation** of the checksum and all 10 filters, used by filter tests to generate valid/invalid IDs without depending on the service's own filter logic.
- All async API tests must be marked `@pytest.mark.asyncio(loop_scope="session")` or they fail with "event loop is closed" (single shared HTTP client and event loop).
- Base URL defaults to `http://localhost:8000`; overridable via `--base-url` CLI flag or `IDGEN_BASE_URL` environment variable.
- Technology stack: pytest, httpx (async), pytest-asyncio, pytest-html, pytest-order, pytest-metadata.

## Terminology introduced

- **Exhaustive tests** — tests that deliberately drain all available IDs from small ID types to verify uniqueness guarantees; destructive and must never be run against ID types in production use.
- **Exhaustion tests** — distinct from exhaustive tests; verify that the service returns the correct `IDG-002` error after ID space is fully consumed.
- **Auto-discovery** — the test framework behaviour of querying `GET /v1/idgenerator/config` at session start to learn available ID types dynamically.
- **pytest marker** — pytest label (`unit`, `api_contract`, etc.) used to filter which test category runs.
- **Independent re-implementation** — a second, test-only implementation of checksum and filter logic in `tests/helpers/`, used to avoid repeating service-side bugs in test assertions.

## Cross-references

- ID Generator service (the system under test)
- ID Generator config endpoint: `GET /v1/idgenerator/config`
- ID Generator version endpoint: `GET /v1/idgenerator/version`
- Companion page: Test Cases (`test-cases.md`) — lists all 59 tests
- PostgreSQL tables `id_pool_farmer` and `id_pool_household` (example ID type tables that must be dropped to reset exhaustive tests)

## Notes for synthesis

- The destructive nature of exhaustive tests is an important operational constraint that any entity page for the ID Generator should surface — running these against live ID pools would permanently exhaust them.
- The independent re-implementation in `tests/helpers/` implies the filter logic is non-trivial enough to warrant a separate reference implementation; entity pages covering ID Generator filters should note this.
- FLT-012 is permanently skipped because the tests do not configure restricted numbers — this represents a testing gap worth tracking.
- The 59-test count comes from the companion `test-cases.md` page, not from this page directly; that page would be the authoritative source for the full test inventory.
