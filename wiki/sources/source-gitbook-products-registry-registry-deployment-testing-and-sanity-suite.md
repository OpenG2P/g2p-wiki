---
title: Testing & the Sanity Suite — Registry Deployment
type: source
slug: source-gitbook-products-registry-registry-deployment-testing-and-sanity-suite
sources:
  - gitbook/products/registry/registry/deployment/testing-and-sanity-suite.md
related: []
tags:
  - registry
  - testing
  - sanity-suite
  - deployment
  - ci
  - helm
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: db4667fdaf4f559a452323eeca1a8d5b9b45ada144d9aa7135778f642eb1fb31
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/deployment/testing-and-sanity-suite
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment/testing-and-sanity-suite.md`, part of the OpenG2P Registry product documentation under the Deployment section.

## Summary

The OpenG2P registry is tested in three distinct places: a sanity suite that runs as a Helm hook Job on every install and upgrade of a deployed registry, CI repository checks that verify configuration coherence (field names, dropdowns, seed SQL) on every push, and the platform's own functional tests that run against pull requests to the registry platform. The sanity suite ships as a container image (`openg2p-registry-sanity-tests`) sourced from `registry-platform/test/sanity`; it verifies the Partner API and optionally the Agent Portal API are up and correctly wired, creates no data, and is safe to run in production environments. An older opt-in e2e extension tier has been removed, and registries that built their own sanity images should revert to pointing at the platform's image. Repository-level CI checks catch a class of silent configuration failures that the sanity suite cannot detect before deployment.

## Key claims

- Testing happens in three tiers: deployed-registry smoke checks (sanity suite), repository CI coherence checks, and platform functional tests.
- The sanity suite runs as a Helm hook Job after every install and upgrade; its pod (`<release>-sanity`) persists after completion so its log remains readable until the next deployment.
- The sanity suite checks that the Partner API serves DCI search, and — if deployed — that the Agent Portal API's credential issuance routes are consistently present or absent and that unauthenticated callers are refused.
- The sanity suite requires nothing beyond the registry itself (no Partner Management, Consent Manager, or login), creates no data, and skips (rather than fails) checks for undeployed components.
- Key Helm/Rancher settings: `sanity.enabled` (default on), `sanity.failOnError` (default on — a failing check fails the deploy), and `sanity.readinessTimeout` (default 180 s, raise on slow clusters).
- The earlier opt-in e2e extension tier is removed; registries must remove their custom sanity image, point `registry.sanity.image` back at the platform image, and drop old e2e values.
- A `run-local.sh` script in `registry-platform/test/sanity` port-forwards APIs and runs the same checks from a laptop: invoked as `NS=trial RELEASE=fr ./run-local.sh`.
- Repository CI checks verify field names resolve to real columns, dropdowns have datasets, data scopes name real fields, and seed SQL is re-runnable — catching silent failures the sanity suite sees too late.
- The source for the sanity image is located at `registry-platform/test/sanity`.

## Terminology introduced

- **Sanity suite** — the set of smoke checks that verify a deployed registry's APIs are up and correctly wired; delivered as the `openg2p-registry-sanity-tests` container image and run as a Helm hook Job.
- **`sanity.failOnError`** — Helm value that causes a failing sanity check to fail the entire install or upgrade; skipped checks do not trigger this.
- **`sanity.readinessTimeout`** — time (seconds) the Job waits for the Partner API to become available before starting checks.
- **e2e tier (deprecated)** — a former opt-in extension mechanism where registries extended the sanity image with their own fixtures and end-to-end tests; removed in the current version.
- **Repository CI checks** — lightweight checks run in CI on every push to verify that the registry's static configuration (field names, dropdowns, data scopes, seed SQL) is internally coherent.

## Cross-references

- Registry platform (`registry-platform`) — the platform repository that ships the sanity image and functional tests.
- Partner API — checked by the sanity suite for liveness and DCI search capability.
- Agent Portal API — conditionally checked by the sanity suite for credential issuance route consistency and authentication enforcement.
- DCI search — the specific protocol endpoint verified by the sanity suite.
- Helm chart — the deployment mechanism that runs the sanity suite as a hook Job.
- Rancher — the UI surface where sanity settings (`sanity.*` / `registry.sanity.*`) are configured.
- "Contracts that fail silently" — a referenced developer-zone page explaining the class of failure that repository CI checks (not the sanity suite) are designed to catch.

## Notes for synthesis

- The document draws a clear architectural boundary: sanity suite = deployed-state verification; repository CI checks = configuration-coherence verification. Entity pages for the registry platform should reflect both tiers distinctly.
- The deprecation of the e2e extension tier is an operational migration concern worth surfacing in any entity page or playbook covering registry upgrades.
- The claim that the sanity suite "creates no data" and is safe in production is a strong guarantee worth preserving in entity-level documentation.
- The `run-local.sh` script is an underdocumented developer affordance; worth noting in a developer workflow entity or playbook.
- The reference to `contracts-that-fail-silently.md` suggests a related source worth ingesting for a complete picture of registry testing philosophy.
