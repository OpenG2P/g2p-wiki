---
title: 'Farmer Registry: Sanity Testing'
type: source
slug: source-gitbook-products-registry-farmer-registry-deployment-sanity-testing
sources:
  - gitbook/products/registry/farmer-registry/deployment/sanity-testing.md
related: []
tags:
  - farmer-registry
  - registry
  - deployment
  - testing
  - sanity
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 312ab8c5fc380c621770f98a336c02392d6a83dab83e14ece5a3e6ca4847f224
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/farmer-registry/deployment/sanity-testing
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/deployment/sanity-testing.md`, part of the Farmer Registry deployment documentation.

## Summary

The Farmer Registry runs the registry platform's shared smoke tests via a Kubernetes Job named `<release>-sanity` on every Helm install and upgrade. The tests verify that the Partner API is live and serves DCI search, and that the agent portal API is live and correctly refuses unauthenticated credential issuance. Tests require no credentials and create no data, making them safe to run in production. By default a test failure causes the Helm deploy to fail; this behaviour can be disabled via a Helm flag. A separate OAS test script (not these smoke tests) performs end-to-end signed/consented search testing through the OpenAgriStack Exchange.

## Key claims

- Smoke tests run from the platform's own image as a Job `<release>-sanity` on every install and upgrade; the feature is controlled by the **Run Sanity Tests** Helm option (default: on).
- Tests cover two surfaces: Partner API liveness with DCI search, and agent portal API liveness with unauthenticated-login rejection.
- Tests are read-only and credential-free, so they are safe to run in production environments.
- A failing test fails the Helm deploy by default (**Sanity - Fail the Deploy on Test Failure**); this can be turned off when an unverified deploy is preferable to a failed one.
- Test results are read with `kubectl -n <namespace> logs job/<release>-sanity`; the finished pod is retained until the next run.
- A skipped test means the component is not enabled in this install (not a failure).
- Absence of a `<release>-sanity` Job entirely indicates an earlier Job in the install sequence failed.
- End-to-end OAS integration testing (signed, consented search through the OpenAgriStack Exchange) is performed by a dedicated OAS test script, not by the sanity suite.

## Terminology introduced

- **Sanity suite / smoke tests** — the platform-level read-only tests run on every install/upgrade; shared across all registry products.
- **`<release>-sanity` Job** — the Kubernetes Job that executes the smoke tests; named after the Helm release.
- **Run Sanity Tests** — Helm option controlling whether the sanity Job is created (default: enabled).
- **Sanity - Fail the Deploy on Test Failure** — Helm option controlling whether a test failure blocks the Helm install/upgrade (default: enabled).

## Cross-references

- Registry platform testing and sanity suite (shared across all registries)
- Partner API
- Agent portal API
- OpenAgriStack (OAS) Exchange
- OAS test script
- Farmer Registry install sequence / data seeding

## Notes for synthesis

The Farmer Registry does not customise the sanity suite — it reuses the platform's tests verbatim. The canonical description of what the tests actually check lives in the shared registry testing page (`gitbook/products/registry/registry/deployment/testing-and-sanity-suite.md`), not here. Entity pages for the Farmer Registry should point at that shared page for test coverage details rather than this one.
