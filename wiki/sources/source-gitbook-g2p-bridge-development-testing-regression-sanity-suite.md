---
title: 'G2P Bridge: Regression Sanity Suite'
type: source
slug: source-gitbook-g2p-bridge-development-testing-regression-sanity-suite
sources:
  - gitbook/g2p-bridge/development/testing/regression-sanity-suite.md
related: []
tags:
  - g2p-bridge
  - testing
  - qa
  - sanity
  - regression
  - pytest
  - celery
  - spar
  - e2e
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 26d01913ad40101acc0f641f63994bca628fc25af8c4ffe468059c9d18975159
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/development/testing/regression-sanity-suite
---
## Origin

GitBook page at `g2p-bridge/development/testing/regression-sanity-suite.md`, documenting the black-box regression and sanity test suite shipped in the G2P Bridge monorepo at [`test/sanity/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/test/sanity).

## Summary

The G2P Bridge Regression Sanity Suite is a Python (pytest) black-box test suite designed to verify the health of an already-deployed Bridge instance by hitting its live URLs. It operates at three levels — smoke (L0), contract (L1), and end-to-end (L2) — covering every Partner API, Bene-Portal, and Example Bank endpoint, plus the complete digital-cash lifecycle verified stage by stage. All test data is namespaced under a `TEST_SANITY` prefix with a per-run token, making it safe to execute against production-in-use environments; SPAR links are auto-unlinked at session end, and disbursement rows persist but are filterable. The suite is complementary to the in-repo white-box unit tests: those are fast and hermetic (CI on every commit), while this suite catches integration and deployment regressions against a real running system. It can run locally via `pytest` or in-cluster as a post-install/post-upgrade Helm hook Job, with results written as HTML and JUnit XML.

## Key claims

- The suite lives at [`test/sanity/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/test/sanity) in the `g2p-bridge` monorepo and is packaged as the Docker image `openg2p/openg2p-g2p-bridge-sanity`.
- Three test levels: `smoke` (L0 — pings every service, no side effects), `contract` (L1 — every endpoint responds for basic input, no side effects), `e2e` (L2 — full cash lifecycle, creates `TEST_SANITY_*` data).
- L1 includes business-rule negative tests (`test_l1_partner_negatives`) asserting the Bridge returns graceful `ERROR` envelopes for invalid disbursement input.
- L1 also tests MT940 reconciliation error handling (`test_l2_mt940_recon`): uploads a crafted MT940 with an unknown reconciliation id and asserts the Bridge records an `INVALID_RECONCILIATION_ID` error.
- Several endpoints are marked `xfail` because they currently return HTTP 500 on invalid input instead of a graceful response — they are tracked, not skipped, and will auto-pass once fixed.
- The L2 e2e flow verifies 7 distinct stages: envelope creation, FA resolution via SPAR, funds check with bank, funds blocked with bank, disbursed to bank, bank credits beneficiary account, and MT940 reconciliation.
- Each e2e stage transition is driven by an asynchronous Celery beat/worker; the suite polls between stages. A full smoke + contract + e2e run typically takes 2–5 minutes on a healthy cluster.
- Configuration lives entirely in `config.yaml`; every value can be overridden by a `SANITY_<UPPER_SNAKE>` environment variable.
- Run-scoped identifiers (beneficiary IDs, disbursement IDs, account numbers, request IDs) are generated per run using a prefix + run token, so concurrent runs never collide.
- Test data is excluded from operational reports by filtering `benefit_program_mnemonic LIKE 'TEST_%'`.
- In-cluster, the suite runs as a post-install/post-upgrade Helm hook Job (`sanity.enabled`); `sanity.failOnError=true` (default) makes a failing run fail the install/upgrade.
- Reports are always available from Job pod logs; an optional nginx viewer (`sanity.viewer.enabled`) serves HTML + run history via a ReadWriteMany PVC.
- Manual teardown for crashed runs is handled via `teardown.py` using per-run manifests stored in `.sanity-runs/`.
- Requests to Bridge and SPAR are signed as detached JWS by default (`sign_requests: true`) using a bundled test `.p12` key trusted by the trial deployment as `PARTNER_TEST_SANITY`.

## Terminology introduced

- **L0 / smoke** — ping-level tests; verifies every service is reachable and treasury is seeded.
- **L1 / contract** — endpoint-level tests; every API endpoint is called for basic valid and invalid input.
- **L2 / e2e** — end-to-end cash lifecycle test, stage-by-stage verification.
- **xfail** — pytest marker for known gaps that are tracked but not counted as failures.
- **TEST_SANITY prefix** — the namespacing convention for all suite-created test data.
- **run token** — a per-run UUID fragment appended to the prefix to prevent cross-run collision.
- **`e2e_pipeline_timeout_seconds` / `e2e_recon_timeout_seconds`** — configurable polling budgets before a stage is declared stalled.
- **`sanity.failOnError`** — Helm value controlling whether a failing sanity Job fails the chart install/upgrade.
- **viewer** — optional nginx sidecar that serves HTML reports from a shared PVC.
- **FA (Financial Address)** — the resolved bank account address returned by SPAR for a beneficiary.

## Cross-references

- G2P Bridge (the system under test)
- Partner API (Bridge-facing API for disbursement envelope management)
- Bene-Portal (beneficiary-facing query API)
- Example Bank (bank simulator used in the e2e happy path)
- SPAR (Social Payments Account Registry — provides FA resolution in the e2e)
- Celery (async task/beat workers driving e2e stage transitions)
- OpenG2P Bridge Helm chart (`openg2p-bridge`) — ships the suite as an optional component
- MT940 (bank statement format used in reconciliation testing)

## Notes for synthesis

- The `xfail`-tracked gaps (graceful handling of past-schedule-date, unknown-program, duplicate-beneficiary, disburse-against-cancelled-envelope, and cancel endpoint HTTP 500) are documented explicitly as known Bridge/Example-Bank robustness deficiencies — worth capturing in the Bridge entity page as open quality gaps.
- The SPAR mapper URL configuration note is significant: the suite runs off-cluster and must use SPAR's public ingress, not the in-cluster service name — this is a non-obvious operational requirement for anyone deploying the sanity suite.
- The ReadWriteMany PVC requirement for the nginx viewer may be a constraint in environments without RWX storage classes (e.g. single-node or cloud providers without NFS/CephFS).
- There is no delete API for Bridge disbursements — test rows permanently persist, filtered only by the `TEST_%` naming convention. This is called out as a deliberate design constraint, not an oversight.
