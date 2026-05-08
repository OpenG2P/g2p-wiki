---
title: ID Generator Service — Testing
type: source
slug: source-gitbook-platform-platform-services-id-generator-testing
sources:
  - gitbook/platform/platform-services/id-generator/testing.md
related:
  - concept-openg2p-stack
tags:
  - id-generator
  - testing
  - integration-tests
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 9f2c19225068b8f33b27716d51afd0c8496c948c18ad17cef765cabe3fd5791a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/id-generator/testing
---
## Origin

GitBook page at `gitbook/platform/platform-services/id-generator/testing.md` — the test plan for the OpenG2P ID Generator service.

## Summary

The ID Generator service uses exclusively API-level integration tests against a running service instance; there are no unit tests or mocks. Tests are organised into five ordered categories: API contract, filters, exhaustive (drain smallest ID types), exhaustion (verify post-drain errors), and performance (latency percentiles). The test framework auto-discovers ID type names and lengths from the live service's config endpoint at session start, so no ID type names are hardcoded. Running exhaustive tests permanently consumes the two smallest ID types, requiring a table drop and service restart before those tests can be re-run. A human-readable test case inventory is maintained in `tests/test_cases.yaml` in the source repository.

## Key claims

- All tests are integration tests executed against a real running instance (local or remote); no mocking.
- Five test categories executed in order: `api_contract`, `filters`, `exhaustive`, `exhaustion`, `performance`.
- Test auto-discovery fetches `GET /v1/idgenerator/config` at session start to resolve ID type names and lengths.
- Exhaustive and exhaustion tests use the two smallest ID types (by `id_length`); performance tests use the largest.
- Exhaustive tests permanently drain the two smallest ID types — tables must be dropped and service restarted to re-run them.
- A canonical test case inventory is maintained in `tests/test_cases.yaml` (repo: `github.com/OpenG2P/id-generator`).
- HTML test reports include service version, git commit, build time, target URL, and UTC run timestamp, sourced from `GET /v1/idgenerator/version`.
- Technology stack: pytest, httpx (async), pytest-asyncio, pytest-html, pytest-ordering, pytest-metadata.
- The `--base-url` flag configures the target service; tests can run against any deployment, including staging.

## Terminology introduced

- **exhaustive tests** — tests that drain all available IDs from the smallest ID types to verify uniqueness; destructive and non-repeatable without a reset.
- **exhaustion tests** — tests that verify the correct `IDG-002` error is returned after an ID space is fully consumed.
- **auto-discovery** — the test framework pattern of fetching live service config at session start rather than hardcoding ID type names.
- **`id_length`** — a property of ID types used by the test framework to select which types to use for exhaustive/exhaustion vs performance tests.

## Cross-references

- ID Generator service (platform service under OpenG2P Platform)
- `tests/test_cases.yaml` in the `OpenG2P/id-generator` GitHub repository
- `GET /v1/idgenerator/config` — config endpoint used for test auto-discovery
- `GET /v1/idgenerator/version` — version endpoint used for HTML report metadata

## Notes for synthesis

- The `IDG-002` error code is referenced but not defined in this source; the entity or concept page for ID Generator should document what this error code means.
- The destructive nature of exhaustive tests is a notable operational constraint worth surfacing in any entity page covering the ID Generator's test/ops posture.
- No mention of CI integration or how these tests fit into a pipeline — a gap worth tracking.
