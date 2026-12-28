---
title: NSR Sanity Testing — Deployment
type: source
slug: >-
  source-gitbook-products-registry-national-social-registry-deployment-sanity-testing
sources:
  - >-
    gitbook/products/registry/national-social-registry/deployment/sanity-testing.md
related: []
tags:
  - national-social-registry
  - testing
  - deployment
  - sanity-tests
  - dci
  - change-request
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: a871bd7e2538c870e6bfb32aad633ecfc578649fc2f8714ea43ac841ed667064
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/national-social-registry/deployment/sanity-testing
---
## Origin

GitBook documentation page at `gitbook/products/registry/national-social-registry/deployment/sanity-testing.md`, covering the in-cluster sanity suite for the National Social Registry. Source code referenced at [`github.com/OpenG2P/national-social-registry`](https://github.com/OpenG2P/national-social-registry).

## Summary

The National Social Registry (NSR) is verified end-to-end in-cluster by a pytest suite run as a post-install/upgrade Helm Job. The suite follows a two-part model: Set 1 (extension-independent) is inherited from the platform image `openg2p/openg2p-registry-sanity-tests` and contains the harness plus liveness, wiring, and fail-closed tests; Set 2 (field-specific) is layered on by NSR via four files in [`test/sanity`](https://github.com/OpenG2P/national-social-registry/tree/develop/test/sanity) covering NSR-specific fixtures, data seeding, DCI template assertions, and change-request/history verification. Two E2E flows are exercised: DCI data-sharing through Partner Management consent validation, and a full change-request → AWE approval → history → audit trail. Configuration (register id, scopes, UI coordinates) is supplied as Helm values rather than baked into the image, so field divergence requires only a values change, not a code change.

## Key claims

- The NSR sanity image is a thin `FROM` of the platform image, adding only four files in [`test/sanity`](https://github.com/OpenG2P/national-social-registry/tree/develop/test/sanity).
- Set 1 tests (liveness, wiring, fail-closed cases) run unchanged on every registry; Set 2 tests assert NSR-specific DCI template shape, register tables, and change-request rows.
- The DCI e2e verifies that consented scopes carry seeded values AND that unconsented scopes never appear in the response.
- The change-request flow goes through the full AWE approval pipeline; it deliberately avoids calling `approve_change_request` directly because that endpoint bypasses AWE.
- Three Helm values control the Job: `registry.sanity.enabled` (creates the Job at all), `registry.sanity.runE2e` (smoke vs full e2e), and `registry.sanity.failOnError` (whether pytest's exit code propagates).
- `runE2e: true` seeds a persistent test partner in Partner Management and a `sanity-e2e` Keycloak user; these are left in place after a run and must be removed explicitly when decommissioning an environment.
- The sanity Job runs last, after `db-seed` and `iam-register`; a `db-seed` failure means no sanity Job is created.
- A configured-but-broken dependency causes a test failure rather than a skip — by design, to prevent silent green runs.
- NSR's Individual register currently matches the platform's reference registry because the reference was derived from NSR; owning the four files in NSR is deliberate to allow future divergence without touching the platform.
- Fixture names `cfg.farmer_register_id` and `farmer_seeded` are inherited harness names, not NSR concepts.

## Terminology introduced

- **Set 1** — the extension-independent test set inherited from the platform: liveness, wiring, and fail-closed cases.
- **Set 2** — the field-specific tests layered on by each registry product (NSR in this case): fixtures, data seeding, DCI template assertions, change-request/history verification.
- **sanity Job** — the Kubernetes Job created by the Helm chart post-install/upgrade that runs the pytest suite in-cluster.
- **fail-closed cases** — tests that assert a search without consent, with a bad signature, or with a consent audience lacking an access policy must all be rejected.
- `registry.sanity.runE2e` — Helm value distinguishing smoke-only (no data creation) from full e2e (seeds persistent test data).

## Cross-references

- National Social Registry (product and repository)
- OpenG2P Registry platform (parent, publishes `openg2p/openg2p-registry-sanity-tests`)
- Platform registry sanity suite documentation (`gitbook/products/registry/registry/deployment/testing-and-sanity-suite.md`)
- Partner Management (test partner seeded during e2e)
- DCI (Data Cooperative Initiative) data-sharing standard and template
- Consent Manager (called during DCI validation)
- AWE (Approval Workflow Engine) — full approval pipeline exercised by change-request flow
- Keycloak (IAM — `sanity-e2e` user provisioned during e2e)
- Helm chart (`registry.sanity.*` values block)

## Notes for synthesis

- The two-part inherited/field-specific model is a deliberate architectural pattern worth capturing on the entity page for National Social Registry and potentially as a concept page for the registry sanity framework.
- The warning that `db-seed` failure silently suppresses the sanity Job (no Job object created at all) is a non-obvious operational gotcha worth surfacing in deployment playbooks.
- The note that `approve_change_request` bypasses AWE is a significant semantic distinction — it means there is a "shortcut" endpoint that skips the approval policy; this could be a security or audit concern worth flagging in entity or concept pages covering change requests.
- The persistent test partner/user artefacts left in place after e2e runs are an operational hygiene risk in long-lived environments; worth noting in deployment/decommission playbooks.
- The statement that NSR's Individual register "currently matches the platform's reference registry because the reference was derived from NSR" implies the platform reference was seeded from NSR data — a lineage detail that could affect how the platform test harness is maintained going forward.

## Links in the source

- [sanity/fixtures.py](https://github.com/OpenG2P/national-social-registry/blob/develop/test/sanity/sanity/fixtures.py)
- [sanity/data_seed.py](https://github.com/OpenG2P/national-social-registry/blob/develop/test/sanity/sanity/data_seed.py)
- [tests/test_e2e_dci.py](https://github.com/OpenG2P/national-social-registry/blob/develop/test/sanity/tests/test_e2e_dci.py)
- [tests/test_e2e_change_request.py](https://github.com/OpenG2P/national-social-registry/blob/develop/test/sanity/tests/test_e2e_change_request.py)
