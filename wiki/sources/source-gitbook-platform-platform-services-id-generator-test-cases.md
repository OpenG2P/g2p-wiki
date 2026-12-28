---
title: ID Generator Service — Test Cases
type: source
slug: source-gitbook-platform-platform-services-id-generator-test-cases
sources:
  - gitbook/platform/platform-services/id-generator/test-cases.md
related: []
tags:
  - id-generator
  - testing
  - platform-services
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 6abdc3b1c420d5e34b6c57041f62dd5f0cd7983ae1df09ea19136737cc0b9a66
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/id-generator/test-cases'
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/test-cases.md`, part of the OpenG2P platform services documentation for the ID Generator service.

## Summary

This document catalogues all 59 test cases for the ID Generator service, organised across seven categories: unit tests for exhaustion detection and configuration, API contract tests, filter validation tests, exhaustive issuance tests, exhaustion-state tests, and performance tests. Unit tests run against an in-memory stub and require no live service. API contract, filter, exhaustive, and exhaustion tests require a running service. Performance tests target the longest-configured ID type and specify concrete latency thresholds. The exhaustion tests depend on the exhaustive tests having already run in the same session, implying a sequential dependency between test groups.

## Key claims

- There are exactly 59 test cases across 7 categories (UNT, API, FLT, EXH, EXS, PRF), spread across 7 test files.
- Unit tests (10 total) use an in-memory database stand-in and require no running service; they cover pool exhaustion logic and configuration loading/override behaviour.
- API contract tests (15 total) verify the response envelope, HTTP status codes, error codes (`IDG-002`, `IDG-003`), HTTP method restrictions (405 on GET), input validation (422 on wrong format), and that an OpenAPI 3 spec is available at `/openapi.json`.
- Filter tests (18 total) all use the validate endpoint and consume no IDs; they cover checksum, leading-digit, sequence, repetition, block repetition, even-digit run, first-equals-last, restricted number, cyclic number (`142857`), and length rules, plus boundary-condition allow cases.
- Exhaustive tests (8 total) issue every ID of the two shortest types to verify uniqueness, non-sequential ordering, varied gaps, digit distribution (no digit >50% at any middle position), independence between ID types, and that total issued count falls between 5% and 100% of the raw space.
- Exhaustion tests (4 total) verify that a fully-exhausted type returns HTTP 410 with error code `IDG-002`, that the error is permanent, that other ID types are unaffected, and that the standard response envelope is used.
- Performance thresholds: sequential issue p50 <100 ms, p95 <500 ms, p99 <1 s; 50 concurrent issues complete in <5 s total; validate p50 <50 ms, p95 <200 ms; health check p95 <200 ms.
- Filter test FLT-012 (restricted number) is always skipped at present because no restricted numbers are configured in the test environment.
- The test suite uses pytest markers (`unit`, `api_contract`, `filters`, `exhaustive`, `exhaustion`, `performance`) to group and selectively run categories.
- "Type 1" and "type 2" in the tests refer to the two configured ID types with the shortest IDs; "the longest type" refers to the type with the longest configured ID length — the tests discover these automatically.

## Terminology introduced

- **ID type** — a named configuration of an ID space (length, filters, pool); the service supports multiple types simultaneously.
- **Type 1 / Type 2** — test-time aliases for the two shortest-ID types, resolved automatically by the test suite.
- **The longest type** — test-time alias for the ID type with the longest configured ID length; used by exhaustion and performance tests.
- **Pool exhaustion** — the state where every valid ID in a type's space has been issued; triggers HTTP 410 and error code `IDG-002`.
- **IDG-002** — error code returned when an ID type's space is exhausted.
- **IDG-003** — error code returned when an unknown ID type is requested.
- **Response envelope** — the standard JSON wrapper structure used across all API responses.
- **Cyclic number** — the number `142857`; IDs containing it are rejected by filter rule FLT-013.
- **Restricted number** — a configurable list of numbers whose presence in an ID causes rejection; currently empty in the test environment.

## Cross-references

- ID Generator service (testing procedures referenced via `testing.md`)
- Pool exhaustion detection logic (`test_pool_exhaustion.py`)
- Configuration loading and environment override logic (`test_config.py`)
- OpenAPI specification endpoint (`/openapi.json`)
- Platform services — ID Generator (parent module)

## Notes for synthesis

- The test document does not describe the ID Generator's internal architecture, only its observable behaviour through tests; entity synthesis should draw primarily from other source documents for implementation details.
- FLT-012 being permanently skipped is a gap worth flagging: restricted-number filtering is implemented but untested in the reference environment.
- The 5%–100% yield range in EXH-008 is notably wide; the lower bound implies the filter rules can discard up to 95% of the raw numeric space, which is architecturally significant for capacity planning.
- The exhaustion test group's dependency on the exhaustive group being run first in the same session suggests the test suite is stateful; this is relevant for CI pipeline design.
- No test covers concurrent writes to the same ID type from multiple service instances (race conditions / distributed uniqueness), which may be a gap worth flagging in research-queue.
