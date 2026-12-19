---
title: Sanity Testing — National Social Registry
type: source
slug: >-
  source-gitbook-products-registry-national-social-registry-deployment-sanity-testing
sources:
  - >-
    gitbook/products/registry/national-social-registry/deployment/sanity-testing.md
related: []
tags:
  - registry
  - national-social-registry
  - testing
  - sanity
  - deployment
  - dci
  - change-request
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 10c5e50c382e1def505f75d433408c6e9ae85842c918f772ab7e8caddc8b8ae1
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/national-social-registry/deployment/sanity-testing
---
## Origin

GitBook page at `products/registry/national-social-registry/deployment/sanity-testing.md`, documenting the in-cluster sanity test suite for the National Social Registry (NSR), part of the OpenG2P Registry product.

## Summary

The National Social Registry runs a pytest-based sanity suite as a post-install/upgrade Helm Job. The suite is split into two sets: Set 1 is extension-independent and inherited from the platform image `openg2p/openg2p-registry-sanity-tests` (covering liveness, wiring, and fail-closed cases); Set 2 is NSR-specific and lives in four files under `test/sanity` in the NSR repo. NSR's Set 2 currently closely mirrors the platform's reference registry because NSR was the reference — but ownership is kept deliberately separate so NSR fields can diverge without touching platform code. Two end-to-end flows are covered: DCI data-sharing with consent scope clamping, and the full change-request → AWE approval → history → audit trail. Run behaviour is controlled by three Helm values (`sanity.enabled`, `sanity.runE2e`, `sanity.failOnError`), and the Job runs last in the hook chain so IAM roles are registered before consent and change-request tests execute.

## Key claims

- The NSR sanity image is a `FROM` of the platform's `openg2p/openg2p-registry-sanity-tests` base image, adding only four NSR-specific files.
- Set 1 (platform-owned) tests: liveness/wiring, and three fail-closed cases — search without consent, with bad signature, with a consent audience that has no access policy in Partner Management.
- Set 2 (NSR-owned) files: `sanity/fixtures.py`, `sanity/data_seed.py`, `tests/test_e2e_dci.py`, `tests/test_e2e_change_request.py`.
- Configuration (register id, DCI reg-type, consent scopes, change-request tab/section) is supplied via Helm `registry.sanity.*` values, not baked into the image.
- The DCI e2e asserts consented scopes carry seeded values AND unconsented scopes never appear.
- The change-request e2e deliberately avoids calling `approve_change_request` directly (which bypasses AWE) to prove the approval policy is exercised.
- `sanity.runE2e: false` (default) is smoke-only and seeds no data; `true` seeds a persistent test partner and `sanity-e2e` Keycloak user that must be removed manually on decommission.
- `sanity.failOnError: true` (default) propagates pytest's exit code; gates on failures not skips — unconfigured dependencies still skip and stay green.
- The sanity Job runs after `db-seed` and `iam-register` hooks; a `db-seed` failure means no sanity Job is created at all.
- Finished pods are retained so logs remain readable via `kubectl logs job/<release>-sanity`.
- `cfg.farmer_register_id` and `farmer_seeded` fixture names are inherited harness names, not NSR domain concepts.

## Terminology introduced

- **Set 1** — extension-independent tests inherited from the platform harness; run unchanged on every registry.
- **Set 2** — field-specific tests owned by the individual registry (NSR in this case); four files in `test/sanity`.
- **sanity.runE2e** — Helm value that distinguishes smoke-only (`false`) from full e2e (`true`) mode.
- **sanity.failOnError** — Helm value controlling whether pytest exit code propagates as a Helm hook failure.
- **DCI data-sharing flow** — e2e that exercises partner-signed DCI envelope → consent validation → scope-clamped response.
- **Change-request flow** — e2e that exercises staff-portal-api raise → AWE approval stages → webhook apply → history/audit assertions.

## Cross-references

- Platform registry sanity suite documentation (`products/registry/registry/deployment/testing-and-sanity-suite.md`)
- National Social Registry repository at `github.com/OpenG2P/national-social-registry`
- Platform base image `openg2p/openg2p-registry-sanity-tests`
- Partner Management (for access policy seeding)
- Consent Manager (for `/validate` calls during DCI flow)
- AWE (Approval Workflow Engine) — approval stage execution and HMAC-signed webhook
- Keycloak — IAM, user provisioning, role/permission registration
- DCI (Data and Credential Interoperability) — envelope and template standard used in the e2e

## Notes for synthesis

- The platform sanity suite base (`testing-and-sanity-suite.md`) is the authoritative reference for Set 1 details; this page explicitly defers to it and covers only the NSR delta — entity synthesis for the NSR entity should cross-link both.
- The deliberate avoidance of `approve_change_request` in the change-request e2e is a non-obvious design decision worth surfacing in an entity page on the NSR deployment or the AWE integration.
- The persistent side-effects of `runE2e: true` (test partner, Keycloak user) are a known operational hazard worth noting in any playbook covering NSR decommission or environment teardown.
