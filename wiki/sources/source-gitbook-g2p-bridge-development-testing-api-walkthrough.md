---
title: G2P Bridge API Walkthrough (Postman)
type: source
slug: source-gitbook-g2p-bridge-development-testing-api-walkthrough
sources:
  - gitbook/g2p-bridge/development/testing/api-walkthrough.md
related: []
tags:
  - g2p-bridge
  - testing
  - postman
  - disbursement
  - api
  - walkthrough
  - training
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 4b7974b37f02c2c6a16ad020bdfdb713e950150afff08fcdc0cf9994dfba4d34
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/development/testing/api-walkthrough
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/testing/api-walkthrough.md`, part of the G2P Bridge development/testing section; the walkthrough artifacts live in the monorepo at [`test/api-walkthrough/`](https://github.com/OpenG2P/g2p-bridge/tree/develop/test/api-walkthrough) on GitHub.

## Summary

This document describes a guided, manual Postman walkthrough of the G2P Bridge disbursement APIs, intended for implementers who have installed G2P Bridge, SPAR, and the Example Bank. It walks a batch of 25 synthetic beneficiaries through the full digital-cash lifecycle: SPAR linking, envelope creation, disbursement batching, asynchronous pipeline observation, and reconciliation. The walkthrough is explicitly positioned as a learning and demonstration tool rather than an automated test — the Regression Sanity Suite fills the automated pass/fail role. The collection is built from a single generator script ([`build_collection.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/test/api-walkthrough/build_collection.py)) and can also run headless via newman for CI.

## Key claims

- The walkthrough consists of six Postman folders executed in order: health checks, envelope creation, SPAR linking (data-driven with CSV), disbursement batch creation (single call), pipeline observation (re-run repeatedly), and SPAR cleanup.
- All Bridge and SPAR requests are signed with a detached JWS (`alg: RS256`) by a pre-request script; the shipped key signs as `sender_app = TRAINING` and the trial deployment seeds the corresponding `PARTNER_TRAINING` certificate, so no setup is required for the default install.
- The `create_disbursements` API must receive an entire batch in a single call under one `batch_control_id`; calling it once per beneficiary with the same id collides and fails.
- The disbursement pipeline is asynchronous; folder 5 is designed to be re-run every 15–30 seconds to observe stages advancing: FA resolution → funds available → funds blocked → sponsor dispatch → beneficiaries credited → reconciled.
- The seed CSV ships with 25 rows mixing three scenarios: 20 `happy` (paid and reconciled), 3 `missing_from_spar` (never disbursed — FA resolution skips them), and 2 `bad_account` (routed to a clearing account, own account never credited).
- The Example Bank is a simulator; foreign-bank payments fail randomly (~30%), so `bad_account` failures are probabilistic rather than deterministic; the reliable observable effect is that the beneficiary's own account is never credited.
- Reconciliation depends on the disbursement ID riding in the MT940 `:61:` reference field (max 16 characters); the collection keeps IDs short (`D` + token + index) to fit this constraint.
- The collection can run headless with newman and exercises signed Bridge and SPAR calls; in that mode each CSV row acts as a self-contained mini-campaign.
- All walkthrough data (envelopes, disbursements) is namespaced by `run_id`, so multiple runs coexist and can be explored in Superset dashboards after the walkthrough.
- The three artifacts (collection JSON, environment JSON, CSV) are generated from [`test/api-walkthrough/build_collection.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/test/api-walkthrough/build_collection.py); that script is the source of truth, mirroring the request shapes used by the sanity suite.

## Terminology introduced

- **Envelope** (`CASH_DIGITAL` type) — the container created before disbursements; the walkthrough creates one per campaign.
- **batch_control_id** — the identifier for a single `create_disbursements` call; one record per call, so a batch must be sent together.
- **run_id / run_token** — a per-campaign unique pair minted in folder 2; used to namespace disbursement IDs and prevent collisions across walkthrough runs.
- **scenario** (CSV column) — drives per-row walkthrough behaviour: `happy`, `missing_from_spar`, or `bad_account`.
- **Verify Partner Signatures** — the Bridge deployment flag that toggles JWS signature verification; on by default.
- **sender_app / sender_app_mnemonic** — the partner identifier embedded in requests; the Bridge verifies against `PARTNER_<mnemonic>` in Partner Manager.
- **signing_kid** — the JWS `kid` header, set to the signing certificate's SHA-256 thumbprint.
- **Regression Sanity Suite** — the automated pass/fail counterpart to this manual walkthrough (referenced but not documented here).

## Cross-references

- G2P Bridge (the system under test)
- SPAR (address mapper used for FA resolution in step 3 and 6)
- Example Bank (payment simulator used as the disbursing bank)
- Partner Manager (service that stores partner public certificates for JWS verification)
- Superset dashboards (Operations Overview, Failures & Exceptions, SPAR dashboards)
- Regression Sanity Suite (automated counterpart)
- Address resolver / account-mapper resolution (SPAR strategy configuration referenced in troubleshooting)
- Onboarding Partners (referenced for onboarding a partner certificate in Partner Manager)

## Notes for synthesis

- The 16-character MT940 `:61:` reference limit is a non-obvious constraint that affects disbursement ID design; worth surfacing in any entity page covering the reconciliation flow.
- The distinction between this walkthrough and the Regression Sanity Suite is explicitly drawn in the source: both cover the same flow but differ in automation and intent. An entity or flow page covering the G2P Bridge testing approach should represent both.
- The `bad_account` scenario's probabilistic failure (simulator randomness) means the walkthrough's end state is described as approximate (~20 reconciled OK, up to 2 with errors, 3 never disbursed); synthesis should not treat these as exact counts.
- [`build_collection.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/test/api-walkthrough/build_collection.py) is the single source of truth for both the collection and the sanity suite request shapes — this coupling is architecturally significant and worth noting in a testing entity page if one is created.
