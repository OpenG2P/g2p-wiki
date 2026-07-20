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
  - training
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: a6f07145e5ee328e2dba93a4a42b5d627da2e94d229a6f408196da94dc75f984
source_urls:
  - >-
    https://docs.openg2p.org/latest/g2p-bridge/development/testing/api-walkthrough
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/testing/api-walkthrough.md`, part of the G2P Bridge development documentation.

## Summary

This document describes a manual, hands-on Postman walkthrough of the G2P Bridge disbursement APIs, intended for implementers learning the system or doing live demos. It covers the complete digital-cash lifecycle across six ordered Postman folders: health checks, envelope creation, SPAR linking, batch disbursement submission, asynchronous pipeline observation, and SPAR cleanup. A 25-row seed CSV drives the data-driven folders and deliberately mixes success and failure scenarios so learners observe both happy-path and error outcomes. Every Bridge and SPAR request is signed as a detached JWS (RS256) using a pre-request script; the walkthrough ships with a bundled test-partner key that the trial deployment trusts out of the box. The three walkthrough artifacts (collection, environment, CSV) are generated from a single Python script (`build_collection.py`) and can also run headless via newman for lightweight CI.

## Key claims

- The walkthrough lives at `test/api-walkthrough/` in the G2P Bridge monorepo on GitLab.
- The seed CSV ships with 25 beneficiaries across three scenarios: `happy` (20 rows — paid and reconciled), `missing_from_spar` (3 rows — never disbursed), and `bad_account` (2 rows — routed to clearing account, own account never credited).
- The `bad_account` behavior is simulator-specific: the Example Bank randomly reverses ~30% of foreign-bank payments but the reliable, observable effect is that the beneficiary's own account is never credited.
- Every Bridge and SPAR request is signed as a detached JWS (`alg: RS256`) with the signature in the `Signature` header as `base64url(header)..base64url(sig)` (empty payload segment).
- The Bridge derives the partner from `sender_app_mnemonic` and verifies the signature against the partner's public key fetched from the Partner Manager service as `PARTNER_<MNEMONIC>`.
- The shipped key signs as `sender_app = TRAINING`; the trial seeds that certificate as `PARTNER_TRAINING`, so no key setup is needed against a default trial install.
- `sign_requests=false` disables signing for deployments with signature validation off.
- A `create_disbursements` call must batch all disbursements in a single call per `batch_control_id`; calling it once per beneficiary with the same id causes collisions and failures.
- The disbursement pipeline is asynchronous; Folder 5 (Observe the pipeline) must be re-run every ~15–30 seconds to watch stages advance: FA resolution → funds available → funds blocked → sponsor dispatch → beneficiaries credited → reconciled.
- The `disbursement_id` is embedded in the MT940 `:61:` reference field, which has a hard 16-character limit.
- Folder 2 (envelope creation) mints a fresh `run_id` / `run_token` per campaign; re-running always starts from Folder 2 to avoid duplicate-id errors.
- The three artifacts are generated from `test/api-walkthrough/build_collection.py`; after edits, run `python3 build_collection.py` to regenerate.
- The collection runs headless via newman; data-driven folders are passed with `-d beneficiaries.csv`.

## Terminology introduced

- **Disbursement envelope** — a container of type `CASH_DIGITAL` grouping a batch of disbursements under one envelope id.
- **batch_control_id** — identifier for a single `create_disbursements` API call; all disbursements in a batch share this id and must be submitted together.
- **run_id / run_token** — campaign-scoped identifiers minted when Folder 2 runs; used to namespace disbursement ids so re-runs do not collide.
- **sender_app_mnemonic** — the partner identifier embedded in requests; the Bridge resolves the partner's verification key from `PARTNER_<MNEMONIC>`.
- **signing_kid** — the JWS `kid` header value, set to the signing certificate's SHA-256 thumbprint.
- **scenario** — a CSV column that drives walkthrough behavior per beneficiary row (`happy`, `missing_from_spar`, `bad_account`).
- **FA resolution** — Financial Address resolution; the first asynchronous stage in the disbursement pipeline where SPAR is queried for each beneficiary's bank financial address.
- **CASH_DIGITAL** — the envelope type used for digital cash disbursements in this walkthrough.

## Cross-references

- G2P Bridge — the service under test
- SPAR (Social Protection Account Registry) — used for beneficiary Financial Address (FA) linking and resolution
- Example Bank — the bundled bank simulator used in the walkthrough deployment
- G2P Bridge Regression Sanity Suite — the automated, pass/fail counterpart to this manual walkthrough
- Partner Manager service — stores and serves partner public certificates for signature verification
- Superset dashboards — visualise walkthrough data after the run (Operations Overview, Failures & Exceptions, SPAR dashboard)
- G2P Bridge address resolver with SPAR — referenced for SPAR strategy configuration (`spar_strategy_id`)
- Onboarding Partners documentation — referenced for how to register a partner certificate as `PARTNER_<mnemonic>`

## Notes for synthesis

- The walkthrough and the Regression Sanity Suite cover the same lifecycle flow but serve different purposes: this is manual/training-oriented, the sanity suite is automated CI. Entity pages for G2P Bridge should reflect that both paths exist and are generated from the same source (`build_collection.py` mirrors sanity suite request shapes).
- The `bad_account` simulator behavior (probabilistic ~30% reversals, clearing-account routing) is specific to the Example Bank and must not be attributed to production bridge or bank behavior in entity or concept pages.
- The `spar_strategy_id` default of `5` is a concrete config value that may drift; synthesis of entity-spar or entity-g2p-bridge should not hard-code this without flagging it as environment-specific.
- The 16-character MT940 `:61:` reference limit on `disbursement_id` is a non-obvious operational constraint worth capturing in the G2P Bridge entity's data model or deployment shape section.
- The `jsrsasign_url` pointing to a CDN is a dependency for the pre-request signing script; air-gapped deployments may need to host this library locally — a gap not addressed in this document.
