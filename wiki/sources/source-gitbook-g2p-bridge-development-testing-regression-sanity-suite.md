---
title: 'G2P Bridge: Regression Sanity Suite'
type: source
slug: source-gitbook-g2p-bridge-development-testing-regression-sanity-suite
sources:
  - gitbook/g2p-bridge/development/testing/regression-sanity-suite.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - g2p-bridge
  - testing
  - regression
  - sanity
  - pytest
  - e2e
  - celery
  - spar
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 26d01913ad40101acc0f641f63994bca628fc25af8c4ffe468059c9d18975159
source_urls:
  - >-
    https://docs.openg2p.org/latest/g2p-bridge/development/testing/regression-sanity-suite
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/testing/regression-sanity-suite.md`, documenting the black-box regression and sanity test suite for an installed G2P Bridge instance.

## Summary

The G2P Bridge regression sanity suite is a Python (pytest) test harness that validates an already-deployed Bridge by exercising its live endpoints and running a full digital-cash end-to-end flow. It is structured into three levels: L0 (smoke — reachability), L1 (contract — every API endpoint accepts basic input and rejects bad input with graceful G2P ERROR envelopes), and L2 (e2e — a seven-stage cash lifecycle verified stage by stage via polling against asynchronous Celery workers). All test data is namespaced under a `TEST_SANITY` prefix with a per-run token so it is safe to run against production-like or in-use environments; SPAR links are unlinked at session end and Bridge disbursement rows are filtered from reports via `benefit_program_mnemonic LIKE 'TEST_%'`. The suite runs either locally via `pytest` or in-cluster as a post-install/post-upgrade Helm hook Job (Docker image `openg2p/openg2p-g2p-bridge-sanity`), with optional HTML report viewer. It is explicitly complementary to the white-box unit tests already present in the monorepo.

## Key claims

- The suite lives at `test/sanity/` in the `g2p-bridge` monorepo and is complementary — not a replacement — for the white-box unit tests in `core/partner-api/tests/`.
- L1 contract tests cover all Partner API, Bene-Portal, and Example Bank endpoints; several are marked `xfail` because the Bridge currently returns HTTP 500 `Unknown Error` on invalid input rather than a graceful response (tracked as known gaps).
- L1 negative tests (`test_l1_partner_negatives`) assert that the Bridge rejects bad disbursement input (missing beneficiary, negative amount, total over envelope sum, count over envelope) with G2P `ERROR` envelopes; additional gaps (past schedule date, unknown program, duplicate beneficiary, disburse against cancelled envelope) are `xfail`-tracked as not yet rejected.
- The L2 e2e flow verifies seven discrete stages: envelope creation, FA resolution via SPAR, funds check with bank, funds block with bank, dispatch to bank, beneficiary credit confirmation, and MT940 reconciliation.
- Because each stage transition is driven by an asynchronous Celery beat/worker, the suite polls between stages; a full run typically completes in 2–5 minutes on a healthy cluster.
- All editable seed data (treasury account, currency, beneficiary bank code, SPAR strategy id, batch size/amount, program/benefit identifiers) lives in `config.yaml`; run-scoped identifiers are generated per run to prevent collisions.
- Any `config.yaml` value can be overridden with a `SANITY_<UPPER_SNAKE>` environment variable.
- `spar_mapper_base_url` is required for e2e and must point at SPAR's public ingress because the suite runs off-cluster.
- The `sign_requests` option (default `true`) signs Bridge and SPAR requests as detached JWS using the bundled test `.p12` key (registered as `PARTNER_TEST_SANITY`), enabling the suite to pass against environments with partner signature validation enabled.
- In-cluster deployment is a post-install/post-upgrade Helm hook Job; `sanity.failOnError=true` (default) causes a failing sanity run to fail the install/upgrade.
- The optional nginx report viewer (`sanity.viewer.enabled`) requires a ReadWriteMany PVC.
- A manual teardown script (`teardown.py`) handles SPAR link cleanup for crashed runs using per-run manifests stored under `.sanity-runs/`.

## Terminology introduced

- **L0 / smoke** — reachability level: pings every service and confirms SPAR is reachable.
- **L1 / contract** — API contract level: every endpoint is called for basic input and bad-input rejections.
- **L2 / e2e** — end-to-end level: full cash lifecycle executed and verified stage by stage.
- **`xfail`** — a pytest marker used here to track known Bridge/Example Bank robustness gaps; these tests are called but expected to fail and do not count as failures.
- **`TEST_SANITY` prefix** — the namespace convention for all suite-created data, enabling a single SQL filter to exclude test rows from operational reports.
- **Run token** — per-run suffix appended to the `TEST_SANITY` prefix to prevent inter-run collisions.
- **`e2e_pipeline_timeout_seconds` / `e2e_recon_timeout_seconds`** — configurable polling budgets for each stage; when exceeded, the suite fails and identifies the stalled stage.
- **`sanity.failOnError`** — Helm chart value controlling whether a failing sanity Job fails the install/upgrade (true, default) or is advisory (false).

## Cross-references

- G2P Bridge (the system under test)
- Partner API (endpoint coverage: `create_disbursement_envelopes`, `cancel_disbursement_envelope`, `create_disbursements`, `get_disbursement_status`, `upload_mt940`, and others)
- Beneficiary Portal (Bene-Portal) (`get_all_disbursements`, `get_disbursement_summary_till_date`)
- Example Bank simulator (`check_funds`, `block_funds`, `generate_account_statement`, `initiate_payment`, `ussd`)
- SPAR (Social Protection Account Registry) — used for FA resolution and beneficiary ID linking in the e2e flow
- Celery beat/worker — drives the asynchronous stage transitions the e2e polls against
- MT940 — bank statement format used for reconciliation verification in stage 7
- `openg2p-bridge` Helm chart — ships the suite as an optional `sanity` component
- JUnit XML — output format enabling CI integration

## Notes for synthesis

- Several L1 endpoints are `xfail` for HTTP 500 on invalid input; this is an acknowledged Bridge/Example Bank gap, not a suite limitation. Entity pages for G2P Bridge and Example Bank should note these as known robustness gaps.
- The SPAR mapper URL is not derivable from the Bridge chart's namespace convention — it must be set explicitly (`spar_mapper_base_url`), and the source notes SPAR hostnames vary by environment. This is a meaningful operational friction point worth capturing in any SPAR integration entity page.
- The suite is described as "Phase 1" with CI/CD automation (GitHub workflow, auto-deploy, emailed reports) as a later phase, indicating the current state is manual-trigger or helm-hook only. This scope boundary should be noted if entity pages describe CI coverage.
- The source does not specify which version of the `openg2p-bridge` chart introduced the sanity hook or when this suite was written; `confidence` is high for the feature description but version anchoring is absent.
