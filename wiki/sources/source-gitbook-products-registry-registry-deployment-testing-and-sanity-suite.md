---
title: Testing & the Sanity Suite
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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: abd4750e2d16bc17ea8f5721e7ad0a6b5da7e4ebdb3c73317fe04448b83bc66b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/deployment/testing-and-sanity-suite
---
## Origin

GitBook page at `products/registry/registry/deployment/testing-and-sanity-suite.md` in the OpenG2P documentation repository.

## Summary

A registry built on the OpenG2P registry platform is tested in three distinct places: the deployed registry (sanity suite as a Helm hook Job), the registry's own repository (coherence checks in CI), and the platform repository (functional API and UI tests in CI). The sanity suite ships as the `openg2p-registry-sanity-tests` image from `registry-platform/test/sanity`, runs after every install and upgrade, checks that the Partner API and (optionally) Agent Portal API are live and correctly configured, creates no data, and is safe in production. An earlier opt-in e2e tier that allowed registries to extend the sanity image with their own fixtures is now removed; registries that did this must revert to pointing at the platform image. Repository-level coherence checks (field names resolving to columns, dropdowns having datasets, seed SQL re-runnability) run in CI and catch silent failures the sanity suite cannot surface early enough.

## Key claims

- Three testing tiers exist: deployed-registry smoke checks (sanity suite), repository coherence checks (CI on push), and platform functional tests (CI on PR to the platform).
- The sanity suite runs as a Helm hook Job (`<release>-sanity` pod) on every install and upgrade of the Helm chart.
- The sanity suite image is `openg2p-registry-sanity-tests`, sourced from `registry-platform/test/sanity`.
- Checks covered: Partner API availability and DCI search; Agent Portal API availability, credential issuance route completeness (all present or all absent), and rejection of callers with no agent token.
- The sanity suite creates no data and requires no external dependencies (no Partner Management, Consent Manager, or login), making it safe in production environments.
- A component that is not deployed (e.g., Agent Portal) causes its checks to be skipped rather than failed.
- Three Helm values control the suite: `sanity.enabled` (default on), `sanity.failOnError` (default on — failing check fails the deployment), and `sanity.readinessTimeout` (default 180 s).
- In a registry chart the values are prefixed `registry.sanity.*` rather than `sanity.*`.
- The finished Job pod is preserved until the next install or upgrade so its log remains readable.
- A `run-local.sh` script in `registry-platform/test/sanity` port-forwards APIs and runs the same checks from a laptop (`NS=trial RELEASE=fr ./run-local.sh`).
- The opt-in e2e tier (registry-extended sanity image via `FROM openg2p-registry-sanity-tests`) is removed; the image now runs only smoke checks and ignores additional test files.
- Migration path: remove the registry's own `docker/sanity-tests` and build entry, point `registry.sanity.image` back at the platform image, and drop old `registry.sanity.*` e2e values.
- Repository coherence checks catch a class of silent failure described further at `developer-zone/building-a-registry/contracts-that-fail-silently.md`.

## Terminology introduced

- **Sanity suite** — the platform's set of smoke checks that verify a deployed registry is serving, run as a Helm hook Job after every install or upgrade.
- **`openg2p-registry-sanity-tests`** — the Docker image that ships the sanity suite; built from `registry-platform/test/sanity`.
- **Coherence checks** — CI checks that verify a registry repository's configuration is internally consistent (field names, dropdowns, seed SQL) without requiring a running cluster.
- **`sanity.failOnError`** — Helm value controlling whether a failing sanity check aborts the install or upgrade.
- **`sanity.readinessTimeout`** — Helm value setting how long the Job waits for the Partner API to become ready before starting checks.

## Cross-references

- Registry platform (`registry-platform`) repository, specifically `registry-platform/test/sanity`
- Partner API (DCI search surface)
- Agent Portal API (credential issuance routes)
- Helm chart for the registry platform (`sanity.*` values) and per-registry charts (`registry.sanity.*` values)
- `contracts-that-fail-silently` page under `developer-zone/building-a-registry/`

## Notes for synthesis

- The removal of the e2e tier is a breaking change for any registry that extended the sanity image; the migration steps are explicit and should be surfaced in any entity page covering the registry deployment lifecycle.
- The distinction between `sanity.*` (platform chart) and `registry.sanity.*` (per-registry chart) may cause confusion; worth flagging in an entity or concept page covering Helm configuration.
- The source cross-links to `contracts-that-fail-silently.md`, which likely warrants its own source page and may contain important content about subtle registry configuration bugs.
