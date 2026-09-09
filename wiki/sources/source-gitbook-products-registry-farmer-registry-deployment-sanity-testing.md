---
title: Farmer Registry — Sanity Testing
type: source
slug: source-gitbook-products-registry-farmer-registry-deployment-sanity-testing
sources:
  - gitbook/products/registry/farmer-registry/deployment/sanity-testing.md
related: []
tags:
  - farmer-registry
  - sanity-testing
  - testing
  - deployment
  - dci
  - change-request
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 716607bdb1472120748c272cc957828a4df5988dcf89970f0b26f4eb3d9d75d9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/farmer-registry/deployment/sanity-testing
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/deployment/sanity-testing.md`, describing the in-cluster sanity suite for the Farmer Registry.

## Summary

The Farmer Registry runs a pytest-based end-to-end sanity suite as a post-install/upgrade Helm Job. The suite follows a two-tier model: Set 1 tests (liveness, wiring, fail-closed auth/consent cases) are inherited unchanged from the platform image `openg2p/openg2p-registry-sanity-tests`; Set 2 tests are farmer-specific additions layered via a thin `FROM` image covering four files under `test/sanity`. The e2e exercises two full flows against a live deployment — DCI data-sharing with consent scope clamping, and a change-request-through-AWE-to-audit-trail flow. Configuration (register id, DCI reg-type, consent scopes, tab/section) is supplied via chart values rather than baked into the image, making the same test image reusable across registry variants. The suite is enabled by default but runs in smoke-only mode unless `registry.sanity.runE2e` is set to `true`.

## Key claims

- The Farmer Registry sanity image is a thin `FROM openg2p/openg2p-registry-sanity-tests` that adds four farmer-specific files in `test/sanity`.
- Set 1 (platform-level) tests — liveness, fail-closed consent/signature/audience cases — run unchanged on every registry; the Farmer Registry gets them for free.
- Set 2 (farmer-specific) files: `sanity/fixtures.py`, `sanity/data_seed.py`, `tests/test_e2e_dci.py`, `tests/test_e2e_change_request.py`.
- The farmer DCI template nests demographics under `<scope>.demographic_info` — this is the key structural difference from the base template.
- The change-request e2e never calls `approve_change_request` directly; it drives every AWE stage through the AWE proxy so the approval policy is actually exercised.
- A dependency that is configured but broken now fails rather than silently skips — preventing false-green runs.
- The sanity Job runs after `db-seed` and `iam-register` because the change-request tests require IAM role/permission registration first (otherwise they receive a 403).
- `registry.sanity.enabled` defaults to `true`, `registry.sanity.runE2e` defaults to `false` (smoke only), `registry.sanity.failOnError` defaults to `true`.
- The e2e seeds a persistent test partner, Consent Manager binding, and `sanity-e2e` Keycloak user that are intentionally left in place after runs for post-failure inspection.
- Field-level test changes (DCI template shape, register tables, edited fields) require code changes to Set 2 files; changes to id, scope, or tab/section are values-only changes.

## Terminology introduced

- **Set 1** — the extension-independent platform tests (liveness, wiring, fail-closed auth/consent cases) shipped in the base image.
- **Set 2** — the farmer-specific test additions layered on top of Set 1 in the Farmer Registry image.
- **`registry.sanity.*`** — Helm chart values namespace controlling sanity Job behaviour (`enabled`, `runE2e`, `failOnError`).
- **smoke-only mode** — `runE2e: false`; runs Set 1 tests without seeding persistent data or exercising the full e2e flows.
- **AWE** — the approval workflow engine; the change-request e2e drives approvals through an AWE proxy to validate the policy path.

## Cross-references

- Platform sanity suite base image: `openg2p/openg2p-registry-sanity-tests`
- Farmer Registry source repository: `github.com/OpenG2P/farmer-registry` (Set 2 files under `test/sanity`)
- Platform docs page "Testing & the sanity suite" at `registry/deployment-and-extension/testing-and-sanity-suite.md`
- Partner Management (used for seeding test partner)
- Consent Manager (used for `/validate` calls and binding seeding)
- Keycloak (IAM; `sanity-e2e` user provisioned)
- AWE (approval workflow engine) and AWE proxy

## Notes for synthesis

- The two-tier (Set 1 / Set 2) model is documented once in platform docs and only referenced here; the entity/concept synthesis pass should anchor the canonical definition to the platform testing page, not this one.
- The note that `farmer-registry` has moved to GitHub (`github.com/OpenG2P/farmer-registry`) while the docs live in GitBook may indicate the GitBook source lags the code; synthesis should check whether the platform docs for sanity testing are similarly split.
- No version numbers or image tags are mentioned; confidence in specific tag behaviour is therefore limited.
