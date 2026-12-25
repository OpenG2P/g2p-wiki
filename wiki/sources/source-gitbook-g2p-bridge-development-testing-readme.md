---
title: G2P Bridge Testing Overview
type: source
slug: source-gitbook-g2p-bridge-development-testing-readme
sources:
  - gitbook/g2p-bridge/development/testing/README.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - testing
  - ci
  - regression
  - api
  - performance
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: b3eaa22912df57cff07f6c74dd2853059235da13352f2206572ad08b9dab346b
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/development/testing
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/testing/README.md` — the testing overview for the G2P Bridge component.

## Summary

The G2P Bridge uses four complementary testing layers: unit tests (white-box, mocked, run on every CI commit), a regression sanity suite (black-box, deployed-system, full end-to-end cash flow plus business-rule negatives and MT940 reconciliation-error checks), an API walkthrough via Postman (manual, learn-by-doing, doubles as training), and performance/load tests. The regression sanity suite is the primary integration gate — it covers API-level negative scenarios and MT940 reconciliation-error checks that were previously maintained as separate Postman/script artefacts. The API walkthrough uses editable CSV seed data and mirrors the sanity suite flow but is operator-driven.

## Key claims

- Unit tests live under `core/**/tests/` and run in CI on every commit.
- The regression sanity suite lives under `test/sanity/` and targets a deployed system, not mocked services.
- The sanity suite verifies every API plus full end-to-end cash flow stage by stage, business-rule negatives, and MT940 reconciliation errors.
- The API walkthrough (Postman) lives under `test/api-walkthrough/` and is manual; it uses editable CSV seed data and is explicitly noted as doubling for training purposes.
- Performance/load tests live under `test/`.
- The sanity suite consolidated previously standalone Postman/script artefacts for negative and MT940 reconciliation error scenarios.

## Terminology introduced

- **Regression Sanity Suite** — black-box test suite pointed at a deployed G2P Bridge environment; covers end-to-end cash flow, API negatives, and MT940 reconciliation-error checks.
- **MT940** — a bank statement format; reconciliation-error checks against this format are part of the sanity suite.
- **API Walkthrough** — a Postman-based manual exercise covering the disbursement API flow with CSV seed data; serves as both a functional check and a training tool.

## Cross-references

- G2P Bridge (the component under test)
- Regression Sanity Suite (`regression-sanity-suite.md` sub-page)
- API Walkthrough / Postman (`api-walkthrough.md` sub-page)

## Notes for synthesis

The source is brief and high-level; it does not describe what "cash flow" stages are covered or what specific business rules the negatives test. Deeper detail lives in the linked sub-pages (`regression-sanity-suite.md` and `api-walkthrough.md`), which should be ingested to complete the testing picture for the G2P Bridge entity page.
