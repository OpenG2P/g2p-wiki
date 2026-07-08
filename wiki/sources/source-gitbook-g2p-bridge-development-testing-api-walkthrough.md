---
title: G2P Bridge API Walkthrough (Postman)
type: source
slug: source-gitbook-g2p-bridge-development-testing-api-walkthrough
sources:
  - gitbook/g2p-bridge/development/testing/api-walkthrough.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - g2p-bridge
  - testing
  - postman
  - disbursement
  - api
  - walkthrough
  - training
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 4b7974b37f02c2c6a16ad020bdfdb713e950150afff08fcdc0cf9994dfba4d34
source_urls:
  - >-
    https://docs.openg2p.org/latest/g2p-bridge/development/testing/api-walkthrough
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/testing/api-walkthrough.md`, part of the G2P Bridge development/testing section; the underlying collection lives in the monorepo at `test/api-walkthrough/`.

## Summary

This page is a guided, manual Postman walkthrough of the G2P Bridge disbursement APIs intended for implementers and trainers. It walks through the complete digital-cash lifecycle — linking beneficiaries in SPAR, creating a disbursement envelope, batching disbursements, observing the asynchronous pipeline, and reconciling — using a 25-row CSV seed file that deliberately mixes success and failure scenarios. The walkthrough signs all requests with a detached JWS (RS256) by default, ships with a pre-trusted test-partner key, and can also run headless via newman for CI. It complements the Regression Sanity Suite: the sanity suite is the automated pass/fail check; this walkthrough is the learn-by-doing counterpart. The collection, environment template, and CSV are generated from a single build script (`build_collection.py`) and are designed to be re-usable as demo data population for Superset dashboards.

## Key claims

- The walkthrough covers the full disbursement lifecycle: SPAR link → envelope creation → batch disbursement creation → asynchronous pipeline observation → reconciliation → SPAR unlink.
- All G2P Bridge and SPAR requests are signed with a detached JWS (`alg: RS256`; signature in `Signature` header as `base64url(header)..base64url(sig)`); signing is handled by a Postman pre-request script and also works in newman's sandbox.
- The collection ships with a bundled `test-partner` key that the trial deployment trusts as `PARTNER_TRAINING`; no setup is needed for a trial install.
- The Bridge derives the signing partner from `sender_app_mnemonic` and verifies against the public key stored in Partner Manager as `PARTNER_<MNEMONIC>`.
- The seed CSV has 25 beneficiaries across three scenarios: 20 `happy` (paid and reconciled), 3 `missing_from_spar` (never disbursed), and 2 `bad_account` (foreign-bank routing; own account never credited, ~30% probabilistic reversal by the Example Bank simulator).
- All disbursements for a batch must be sent in a **single** `create_disbursements` call under one `batch_control_id`; splitting across calls with the same id causes collisions.
- The `disbursement_id` rides in the MT940 `:61:` reference field and is capped at 16 characters; the collection keeps ids short (`D` + token + index) by design.
- The collection, environment, and CSV are generated from `test/api-walkthrough/build_collection.py` — this is the single source of truth for request shapes, mirroring the sanity suite.
- The walkthrough can run headless via `npx newman run` with the CSV as a data file; one CSV row per iteration acts as a self-contained mini-campaign.
- Folder 5 (pipeline observation) must be re-run manually every ~15–30 seconds because the pipeline advances on background worker beats, not synchronously.

## Terminology introduced

- **Disbursement envelope** — a container (type `CASH_DIGITAL`) that groups a batch of disbursements; must be created before disbursements are added.
- **batch_control_id** — the identifier for a group of disbursements sent in one `create_disbursements` call; used to query FA-resolution and dispatch status.
- **run_id / run_token** — a per-campaign unique identifier minted by folder 2 to namespace disbursement ids and prevent collisions across walkthrough re-runs.
- **FA resolution** — the step where the Bridge resolves each beneficiary's Financial Address from SPAR before funds can be dispatched.
- **Detached JWS** — a JSON Web Signature where the payload segment is empty (`base64url(header)..base64url(sig)`); used by G2P Bridge for request signing.
- **PARTNER_<MNEMONIC>** — the Partner Manager key registration scheme; the Bridge fetches the partner's public certificate by this name to verify request signatures.
- **scenario** (CSV column) — controls walkthrough behaviour per beneficiary row: `happy`, `missing_from_spar`, or `bad_account`.

## Cross-references

- G2P Bridge (the product being tested)
- SPAR (ID-to-financial-address mapper; linked and unlinked per beneficiary in the walkthrough)
- Example Bank (payment simulator; auto-creates accounts and handles foreign-bank routing)
- Partner Manager (holds partner public certificates for signature verification)
- Regression Sanity Suite (automated complement to this walkthrough)
- Superset dashboards (Operations Overview, Failures & Exceptions, SPAR dashboard — populated by walkthrough data)
- Onboarding Partners guide (for registering custom signing keys)
- Address resolver / account-mapper-resolution tech guide (for SPAR strategy configuration)

## Notes for synthesis

- The walkthrough explicitly distinguishes between `bad_account` (foreign-bank routing; own account never credited) and `missing_from_spar` (never disbursed at all) — these are two distinct failure modes that synthesis of the G2P Bridge entity should surface separately.
- The 16-character MT940 `:61:` reference limit for `disbursement_id` is a non-obvious operational constraint worth capturing in any entity page covering the reconciliation flow.
- The requirement that all disbursements in a batch be sent in a single `create_disbursements` call (not one-per-beneficiary) is a key API contract constraint, not obvious from the endpoint name alone.
- The signing architecture (detached JWS, Partner Manager key lookup by mnemonic) is described here more concretely than in most other sources; this page is a good primary cite for that claim.
