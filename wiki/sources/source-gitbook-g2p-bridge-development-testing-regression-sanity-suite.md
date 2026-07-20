---
title: 'G2P Bridge: Regression / Sanity Suite'
type: source
slug: source-gitbook-g2p-bridge-development-testing-regression-sanity-suite
sources:
  - gitbook/g2p-bridge/development/testing/regression-sanity-suite.md
related: []
tags:
  - g2p-bridge
  - testing
  - regression
  - sanity
  - pytest
  - celery
  - spar
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: f4d8094e251378c861cd688561551cb1e0465e6f8d278e8c753ce924d78b27f1
source_urls:
  - >-
    https://docs.openg2p.org/latest/g2p-bridge/development/testing/regression-sanity-suite
---
## Origin

GitBook page at `g2p-bridge/development/testing/regression-sanity-suite.md`, documenting the black-box regression/sanity suite for an installed G2P Bridge.

## Summary

The G2P Bridge ships a Python (pytest) black-box regression suite (`test/sanity/` in the monorepo) designed to run against a live, already-installed environment — fresh or in-use. It operates across three levels: L0 smoke (service pings), L1 contract (every API endpoint with basic and negative inputs), and L2 end-to-end (full digital-cash lifecycle verified stage by stage). The e2e flow is inherently asynchronous — each stage is driven by Celery beat workers — so the suite polls between stages and a full run typically takes 2–5 minutes. All test data is namespaced under a configurable prefix (default `TEST_SANITY`) with a per-run token, making it safe to run alongside production data and easy to exclude from operational reports. The suite is also packaged as a Docker image and ships in the `openg2p-bridge` Helm chart as an optional post-install/post-upgrade hook Job, with an optional nginx report viewer; failing sanity runs fail the deployment by default.

## Key claims

- The suite is black-box (no code imports) and complementary to the white-box unit tests in `core/partner-api/tests/`; they catch different classes of bug.
- L0/L1 markers (`smoke`, `contract`) create no side-effect data; L2 (`e2e`) creates `TEST_SANITY_*`-namespaced disbursement data and auto-unlinks SPAR links at session end.
- Partner API coverage includes: `ping`, `create_disbursement_envelopes`, `cancel_disbursement_envelope`, `amend_disbursement_envelope`, `create_disbursements`, `cancel_disbursements`, `get_disbursement_status`, `get_disbursement_envelope_status`, `get_disbursement_batch_control`, `upload_mt940`.
- Bene-Portal coverage: `ping`, `disbursement/get_all_disbursements`, `disbursement/get_disbursement_summary_till_date`.
- Example Bank coverage: `ping`, `check_funds`, `block_funds`, `generate_account_statement`, `initiate_payment`, `ussd`.
- Three endpoints in Partner API and three in Example Bank are marked `xfail` — they currently return HTTP 500 on not-found/invalid input instead of a graceful error; they are tracked and will auto-pass once fixed.
- The `test_l1_partner_negatives` module asserts that disbursement validations (missing beneficiary, negative amount, total/count over envelope) return `ERROR` envelopes; additional gaps (past date, unknown program, duplicate beneficiary, disburse against cancelled envelope) are `xfail`-tracked.
- The `test_l2_mt940_recon` module uploads a crafted MT940 with an unknown reconciliation id and asserts the async processor records an `INVALID_RECONCILIATION_ID` error, readable via `get_disbursement_status`.
- The e2e verifies 7 discrete stages: envelope creation → FA resolution (Bridge ↔ SPAR) → funds checked → funds blocked → disbursed to bank → bank distributes to beneficiaries (verified via `check_funds` on the beneficiary account) → MT940 reconciliation.
- All editable seed/config lives in `config.yaml`; run-scoped identifiers are generated per run and are not static.
- Results are written to `results/<test_prefix>_<UTC-timestamp>/report.html` and `junit.xml` automatically.
- The in-cluster Helm chart component (`sanity.enabled`) runs as a post-install/post-upgrade hook Job; `sanity.failOnError=true` (default) causes a failing sanity run to fail the install/upgrade.
- SPAR mapper URL (`sanity.sparMapperBaseUrl`) must be set manually — it is not derivable from the chart because SPAR is a separate deployment.
- An optional nginx viewer (`sanity.viewer.enabled`, off by default) serves HTML reports and run history but requires a ReadWriteMany PVC.
- `sign_requests: true` (default) — the suite signs Bridge and SPAR requests as detached JWS using the bundled test key (`PARTNER_TEST_SANITY`), so it passes against environments with signature validation enabled.

## Terminology introduced

- **L0 / smoke** — ping-level health checks against every service; no data created.
- **L1 / contract** — every API endpoint exercised for basic reachability and business-rule negatives; no persistent data created.
- **L2 / e2e** — full digital-cash lifecycle test, creates `TEST_SANITY_*` data.
- **`xfail`** — expected failure: a known robustness gap tracked in the suite; does not count as a test failure.
- **`TEST_SANITY` prefix** — namespace used for all test-created data; operational reports exclude it with `benefit_program_mnemonic LIKE 'TEST_%'`.
- **`e2e_pipeline_timeout_seconds` / `e2e_recon_timeout_seconds`** — configurable polling budgets before a stage is declared stalled.
- **`sanity.failOnError`** — Helm value controlling whether a sanity failure fails the deployment (default true) or is advisory.
- **Run manifest** — per-run file written to `.sanity-runs/`; used by `teardown.py` to clean up SPAR links if a run crashed.
- **`config.yaml`** — single editable file controlling seed data, service URLs, signing keys, and run behaviour; overridable per-value via `SANITY_<UPPER_SNAKE>` environment variables.

## Cross-references

- G2P Bridge (monorepo, `test/sanity/` directory)
- SPAR (Social Protection Account Registry) — required for e2e FA resolution seeding; separate deployment with its own ingress URL
- Example Bank — simulator used for deterministic happy-path e2e verification
- Celery (beat scheduler and workers) — drives asynchronous stage transitions in the e2e flow
- `openg2p-bridge` Helm chart — ships the sanity suite as an optional hook Job component

## Notes for synthesis

- The `xfail` list in `test_l1_partner_negatives` (past schedule date, unknown program, duplicate beneficiary, disburse against cancelled envelope, cancel endpoint HTTP 500) is an explicit list of known Bridge robustness gaps as of the time this doc was written; the entity page for G2P Bridge should note these as tracked deficiencies rather than features.
- The suite intentionally leaves Bridge disbursement rows in place (no delete API exists); the `TEST_%` filter is the only cleanup mechanism for those rows — worth flagging on the entity page as a data hygiene consideration.
- The SPAR mapper URL being explicitly excluded from chart auto-derivation is an architectural observation: SPAR lives outside the Bridge chart boundary, reinforcing that SPAR is a fully independent service dependency.
- The claim that a full run takes "~2–5 minutes on a healthy cluster" depends on Celery beat cadence (10–30 seconds per beat); this is configuration-dependent and should be treated as a guideline rather than a hard figure.
