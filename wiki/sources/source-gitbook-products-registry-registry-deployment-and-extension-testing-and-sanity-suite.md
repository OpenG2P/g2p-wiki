---
title: Testing & the sanity suite
type: source
slug: >-
  source-gitbook-products-registry-registry-deployment-and-extension-testing-and-sanity-suite
sources:
  - >-
    gitbook/products/registry/registry/deployment-and-extension/testing-and-sanity-suite.md
related: []
tags:
  - registry
  - testing
  - sanity-suite
  - kubernetes
  - dci
  - change-request
  - awe
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 61d1b9ffc352a0b921c421badc5a4faf7b9724ea6b29c863ced220d512cb469c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/deployment-and-extension/testing-and-sanity-suite
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment-and-extension/testing-and-sanity-suite.md`, part of the Registry deployment-and-extension section.

## Summary

The OpenG2P registry platform ships a built-in end-to-end sanity suite as a Docker image (`openg2p-registry-sanity-tests`), deployed as a Kubernetes Job against a live registry. The suite is structured along two axes: depth (smoke vs e2e) and domain-dependence (extension-independent Set 1 vs field-specific Set 2). Set 1 tests platform mechanics — auth, consent enforcement, change-request/AWE/audit flows — and runs unchanged on any registry. Set 2 is domain-specific and must be supplied by each extending registry via a thin Dockerfile that inherits the base image and overlays four files. All configuration for field-specific behaviour is injected via Helm chart `sanity.*` values rather than baked into the image. A second, lighter set of repository-coherence checks (field names, dropdowns, consent scopes, seed SQL) runs in CI on every push without a cluster.

## Key claims

- The sanity image is `openg2p-registry-sanity-tests`; source lives in `registry-platform/test/sanity`.
- The suite runs as a Kubernetes Job against a deployed registry — it is not a unit test suite.
- **Set 1 (extension-independent)**: ping/readiness, auth, "search without consent is rejected", "bad signature is rejected", change-request → AWE → apply → version history → audit — all domain-independent and inherited by every extending registry.
- **Set 2 (field-specific)**: DCI response content, field round-trips through change requests, consent scope clamping — must be provided by the domain registry by overlaying four files (`fixtures.py`, `data_seed.py`, `test_e2e_dci.py`, `test_e2e_change_request.py`) in a child image.
- A domain registry builds its sanity image `FROM openg2p/openg2p-registry-sanity-tests:<version>` and copies exactly those four files to override the reference registry's versions; nothing else changes.
- Configuration is supplied entirely via Helm chart `sanity.*` values (e.g., `farmerRegisterId`, `regType`, `regRecordType`, `searchText`, `dataScopes`, `deniedScopes`, `crTabId`, `crSectionId`).
- `dataScopes` and `deniedScopes` are comma-separated strings, not YAML lists.
- If chart values are left at defaults, the suite passes/fails for the reference registry's reasons, not the extending registry's — a mistyped values key produces no warning.
- The harness identifiers (`farmerRegisterId`, `FARMER_INTERNAL_ID`, `farmer_seeded`, `cfg.farmer_register_id`) are legacy names from the first registry the harness targeted; they mean "the seeded registrant" generically and will not be renamed.
- A second set of lightweight repository-coherence checks (no cluster required) runs in CI on every push and catches silent contract failures that the sanity suite sees too late.
- The reference registry passes the sanity suite out of the box, making every platform build self-verified.

## Terminology introduced

- **Sanity suite** — the shipped end-to-end test image (`openg2p-registry-sanity-tests`) run as a Kubernetes Job against a deployed registry.
- **Set 1 (extension-independent tests)** — platform-mechanics tests that are identical for every registry built on the platform.
- **Set 2 (field-specific tests)** — domain-specific tests that an extending registry must supply by overlaying four files.
- **Smoke tests** — liveness/wiring checks (ping, OpenAPI routes); fast and safe on every install/upgrade.
- **e2e tests** — full signed round-trips covering DCI search + consent enforcement, and change-request → AWE approval → applied change → version history → audit.
- **`farmerRegisterId`** — Helm value naming the seeded registrant's register id; historically named for the first registry but used generically across all registries.
- **`dataScopes`** — comma-separated string of top-level DCI template keys the test consents to; not a YAML list.
- **`deniedScopes`** — comma-separated string of scopes deliberately excluded from consent; clamping test asserts they never appear in responses.
- **Repository-coherence checks** — a lightweight CI-only test set that verifies internal consistency (field-to-column resolution, dropdowns, consent scope existence, seed SQL idempotence) without requiring a deployed cluster.

## Cross-references

- Registry platform (the base product this testing suite ships with)
- DCI search and consent enforcement (the e2e flow being tested)
- AWE (Approval Workflow Engine) — tested as part of the change-request approval flow
- Keycloak — referenced as a dependency for the sanity harness seeding
- Helm chart `sanity.*` values — the configuration surface for the suite
- "Contracts that fail silently" developer-zone page — the motivation for the separate repository-coherence check set

## Notes for synthesis

- The four-file overlay pattern (inherit image, copy only field-specific files) is a strong convention worth surfacing in any entity or playbook page about building a new registry.
- The warning about misconfigured Helm values silently falling back to reference-registry defaults is a notable operational hazard — worth flagging in any registry deployment playbook.
- The inherited naming (`farmerRegisterId` / `FARMER_INTERNAL_ID`) is a deliberate, documented technical debt with a stated rationale (cost of coordinated rename across harness, conftest, and all variants) — synthesis should not treat it as an inconsistency.
- The relationship between the sanity suite and the "contracts that fail silently" page suggests both should be cross-linked in any entity page covering registry testing.
