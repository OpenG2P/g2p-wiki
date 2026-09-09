---
title: 'NSR Deployment: Sanity Testing'
type: source
slug: >-
  source-gitbook-products-registry-national-social-registry-deployment-sanity-testing
sources:
  - >-
    gitbook/products/registry/national-social-registry/deployment/sanity-testing.md
related: []
tags:
  - national-social-registry
  - sanity-testing
  - deployment
  - registry
  - dci
  - testing
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: c839dd549d5951ad5e181889b1ed01784419d37c67e9ef7fea43987dc7b5a6c1
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/national-social-registry/deployment/sanity-testing
---
## Origin

GitBook page at `gitbook/products/registry/national-social-registry/deployment/sanity-testing.md`, describing the in-cluster sanity suite for the National Social Registry and what it adds on top of the inherited platform harness.

## Summary

The National Social Registry (NSR) uses a pytest-based sanity suite run as a post-install/upgrade Helm Job. The suite follows a two-layer model: the platform publishes a base image (`openg2p/openg2p-registry-sanity-tests`) containing the test harness and Set 1 (extension-independent) tests; the NSR image is a thin `FROM` of that base, layering on Set 2 — four files in `test/sanity` that cover NSR-specific fixtures, data seeding, DCI template assertions, and change-request/history verification. The e2e tests cover two full flows against a live deployment: DCI data-sharing (consent-scoped field rendering) and change request → AWE approval → history → audit trail. Test execution is governed by three Helm values (`registry.sanity.enabled`, `registry.sanity.runE2e`, `registry.sanity.failOnError`), and the Job runs last in the hook chain — after `db-seed` and `iam-register` — because it needs IAM roles registered first.

## Key claims

- The NSR sanity image is a `FROM` of the platform's `openg2p/openg2p-registry-sanity-tests` base; NSR adds only four files in `test/sanity`.
- Set 1 (inherited): liveness/wiring tests and fail-closed cases (search without consent, bad signature, unknown consent audience must all be rejected).
- Set 2 (NSR-specific): `sanity/fixtures.py`, `sanity/data_seed.py`, `tests/test_e2e_dci.py`, `tests/test_e2e_change_request.py`.
- Configuration (register id, DCI reg-type, consent scopes, change-request tab/section) is supplied via Helm `registry.sanity.*` values, not baked into the image.
- NSR's Individual register currently matches the platform's reference registry because the reference was derived from NSR; owning Set 2 here means NSR fields can diverge without touching the platform.
- `cfg.farmer_register_id` and the `farmer_seeded` fixture are inherited harness names — they carry NSR's Individual register, not a "farmer" concept.
- The DCI e2e flow asserts that consented scopes carry seeded values and that unconsented scopes never appear.
- The change-request e2e deliberately avoids calling `approve_change_request` directly, because that endpoint bypasses AWE and would prove nothing about the approval policy.
- `registry.sanity.runE2e: false` (default) → smoke only, no data created; `true` → full e2e, seeds a persistent test partner and `sanity-e2e` Keycloak user that must be explicitly removed when decommissioning.
- `registry.sanity.failOnError: true` gates on pytest failures, not skips; unconfigured dependencies cause skips (green), but configured-but-broken dependencies now fail (red).
- The sanity Job runs last in the hook chain; if the Job is missing entirely, check `db-seed` — a `db-seed` failure stops the chain before the sanity Job is created.
- Finished pods are retained so logs remain readable: `kubectl -n <namespace> logs job/<release>-sanity`.
- A field change that the e2e asserts on (DCI template shape, register tables, edited field) requires a code change in Set 2; a change to only an id, scope, or UI coordinate is a values change only.

## Terminology introduced

- **Set 1** — extension-independent tests shipped in the platform base image; run unchanged on every registry.
- **Set 2** — NSR-specific test files layered on top of Set 1 in the NSR image.
- **`registry.sanity.runE2e`** — Helm value that toggles between smoke-only and full e2e mode.
- **`registry.sanity.failOnError`** — Helm value controlling whether a pytest failure propagates as a Job failure.
- **`sanity-e2e`** — the persistent Keycloak user provisioned by the full e2e run.

## Cross-references

- OpenG2P Registry (platform) — publishes the base sanity image and Set 1 tests.
- National Social Registry — the registry this suite validates.
- Partner Management — seeded with a persistent test partner during full e2e runs.
- Consent Manager — called during DCI data-sharing flow to validate consent JWS.
- Keycloak — provisions `sanity-e2e` user during full e2e runs.
- AWE (Approval Workflow Engine) — exercises the change-request approval policy; the e2e routes through AWE rather than calling `approve_change_request` directly.
- DCI (Data and Credential Interoperability) — the envelope and template format exercised by the DCI e2e test.
- Platform docs page "Testing & the sanity suite" — canonical reference for the two-part model.

## Notes for synthesis

- The two-layer test model (platform harness + registry-specific Set 2) is a pattern worth capturing in a concept or comparison page covering how OpenG2P registries extend the platform.
- The deliberate avoidance of `approve_change_request` in the e2e is a non-obvious design choice that carries important meaning about what the test is actually proving — worth surfacing in entity or flow pages covering the change-request lifecycle.
- The note that NSR's reference implementation was derived from NSR itself (circular origin) could cause confusion in synthesis; treat NSR's Set 2 as the canonical reference for what the platform's reference registry looks like, not as a derivative.
