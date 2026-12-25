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
  - pytest
  - dci
  - change-request
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 6c455f93c5bea7d6a2b2e364b1515f0c0c26682aba8e514f4312c91f87ca89e5
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/national-social-registry/deployment/sanity-testing
---
## Origin

GitBook page at `products/registry/national-social-registry/deployment/sanity-testing.md`, part of the OpenG2P documentation for the National Social Registry product.

## Summary

The National Social Registry (NSR) uses a two-part pytest sanity suite run as a post-install/upgrade Helm Job. The suite inherits a platform-published base image (`openg2p/openg2p-registry-sanity-tests`) containing the test harness and Set 1 extension-independent tests (liveness, wiring, and fail-closed security cases), then layers on four NSR-specific files in [`test/sanity`](https://github.com/OpenG2P/national-social-registry/tree/develop/test/sanity) that constitute Set 2. The two end-to-end flows exercised are DCI data-sharing (partner signs a DCI envelope, registry validates consent and clamps output to consented scopes) and change-request-through-AWE (a full approval cycle from request creation to history and audit row). Configuration-only differences — register IDs, consent scopes, UI coordinates — are supplied via Helm `registry.sanity.*` values rather than baked into the image, allowing NSR's fields to diverge from the platform reference without touching the platform.

## Key claims

- The sanity suite is a pytest suite run as a Helm Job after every install or upgrade; it is split into Set 1 (platform-owned, extension-independent) and Set 2 (NSR-specific, four files in [`test/sanity`](https://github.com/OpenG2P/national-social-registry/tree/develop/test/sanity)).
- Set 1 covers liveness/wiring and three fail-closed security cases: search without consent, with a bad signature, or with a consent audience that has no access policy in Partner Management — all must be rejected.
- Set 2's four files are: [`sanity/fixtures.py`](https://github.com/OpenG2P/national-social-registry/blob/develop/test/sanity/sanity/fixtures.py) (seeded record and `g2p_register_individuals` table), [`sanity/data_seed.py`](https://github.com/OpenG2P/national-social-registry/blob/develop/test/sanity/sanity/data_seed.py) (idempotent DB injection), [`tests/test_e2e_dci.py`](https://github.com/OpenG2P/national-social-registry/blob/develop/test/sanity/tests/test_e2e_dci.py) (assertions against the NSR DCI template), and [`tests/test_e2e_change_request.py`](https://github.com/OpenG2P/national-social-registry/blob/develop/test/sanity/tests/test_e2e_change_request.py) (register and history rows in NSR tables).
- The DCI e2e flow asserts that consented scopes carry seeded values *and* that unconsented scopes never appear in the response.
- The change-request e2e deliberately avoids calling `approve_change_request` directly, because that endpoint bypasses AWE and would not validate the approval policy.
- `registry.sanity.runE2e: false` triggers smoke-only mode (no data created); `true` runs the full e2e and seeds a persistent test partner and Keycloak `sanity-e2e` user that must be removed manually when decommissioning.
- `registry.sanity.failOnError: false` makes the Job always exit 0; it gates on failures, not skips — unconfigured dependencies still skip and stay green, but configured-but-broken dependencies now fail rather than skip silently.
- The sanity Job runs last in the hook chain, after `db-seed` and `iam-register`; if no `<release>-sanity` Job appears, `db-seed` failure is the likely cause.
- Fixture names `cfg.farmer_register_id` and `farmer_seeded` are inherited from the platform harness and carry NSR's Individual register; they are not NSR domain concepts.
- NSR currently matches the platform's reference registry because the reference was derived from NSR; NSR owns the Set 2 files so its fields can diverge independently.

## Terminology introduced

- **Set 1** — the extension-independent tests published by the platform base image: liveness, wiring, and fail-closed security cases.
- **Set 2** — the NSR-specific test files layered on top of the platform base image in [`test/sanity`](https://github.com/OpenG2P/national-social-registry/tree/develop/test/sanity).
- **smoke-only mode** — `runE2e: false`; runs Set 1 checks without creating any data or seeding a test partner.
- **fail-closed cases** — tests that assert the registry rejects searches lacking proper consent or a valid signature.
- `registry.sanity.*` — Helm values namespace that supplies configuration (register ID, DCI reg-type, consent scopes, AWE tab/section coordinates) to the sanity Job without baking them into the image.

## Cross-references

- Platform registry sanity suite documentation (`products/registry/registry/deployment/testing-and-sanity-suite.md`)
- Platform base image `openg2p/openg2p-registry-sanity-tests`
- National Social Registry repository at [`github.com/OpenG2P/national-social-registry`](https://github.com/OpenG2P/national-social-registry)
- Partner Management (access policy, consent validation)
- Consent Manager (`/validate` endpoint)
- AWE (Approval Workflow Engine) and its HMAC-signed webhook
- Keycloak (IAM user provisioning for `sanity-e2e`)
- DCI (Digital Convergence Initiative) data-sharing envelope and template
- Staff Portal API (change-request submission endpoint)

## Notes for synthesis

- The page explicitly states NSR's current Set 2 files are "close to the platform's own" because the platform reference was derived from NSR — this is a potential source of future drift worth flagging for entity pages on both NSR and the platform registry.
- The warning that a silent green suite (all consent/signature tests skipping due to unconfigured dependencies) is worse than a red one reflects a deliberate design decision; this rationale is worth carrying into the NSR entity page.
- The `farmer_register_id` / `farmer_seeded` naming mismatch (platform harness names carried into NSR context) could cause confusion for operators; worth noting in the NSR entity or glossary.
- No version pinning or SHA references for the base image are mentioned; confidence in reproducibility details is therefore medium for any entity page that relies on this.
