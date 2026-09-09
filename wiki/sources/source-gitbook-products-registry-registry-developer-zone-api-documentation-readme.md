---
title: Registry API Documentation README
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/README.md
related: []
tags:
  - registry
  - api
  - openapi
  - staff-portal
  - partner-api
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 19f01d3860521bbe5b7dd1086d9a0c8ddd1c312af003e50ebd88e3c9004cc489
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/README.md`, the landing page for the OpenG2P Registry API reference section.

## Summary

OpenG2P Registry exposes two primary REST API surfaces — the Staff Portal API and the Partner API — both generated from OpenAPI specs published in the `registry-platform` repository (now hosted at `github.com/OpenG2P/registry-platform`). The Staff Portal API serves the Registry Staff Portal UI for configuration, record management, change requests, intake forms, and search. The Partner API handles external system integration including data ingestion and DCI-compliant search, and serves as the policy-enforcement point for consent-aware data sharing. The reference pages are kept current by running `tools/gen-openapi-pages.sh` after any route changes, which re-emits every operation from the spec. As of writing, the spec tracks the `develop` branch only; per-release snapshots were removed because the spec was byte-identical across `develop`, `1.1.0`, and `v1.0.0`, rendering 174 endpoints in each case.

## Key claims

- The Registry has two primary API surfaces: Staff Portal API and Partner API.
- Both API reference pages are generated from OpenAPI specs in `registry-platform` at `apis/docs/openapi`.
- The `registry-platform` repository was migrated to `github.com/OpenG2P/registry-platform`.
- The total endpoint count in the spec is 174; at a previous point only 96 of 174 were documented (due to hand-typed `openapi-operation` blocks).
- `tools/gen-openapi-pages.sh` regenerates the full operation list from the spec and must be re-run after route changes.
- Only one version of the reference exists, tracking `develop`; per-release snapshots are deferred until `apis/scripts/generate_openapi.py` runs in CI.
- The Partner API is the policy-enforcement point for consent-aware data sharing.

## Terminology introduced

- **Staff Portal API** — REST API surface consumed by the Registry Staff Portal UI.
- **Partner API** — REST API surface for external system integration, including DCI-compliant search and data ingestion.
- **`openapi-operation` block** — GitBook construct used to render a single endpoint from an OpenAPI spec; hand-typing these led to incomplete coverage.
- **`gen-openapi-pages.sh`** — script that regenerates GitBook API reference pages from the OpenAPI spec.
- **DCI-compliant search** — search interface following the Digital Convergence Initiative protocol, exposed via the Partner API.

## Cross-references

- Registry Staff Portal (consumer of the Staff Portal API)
- Partner APIs design page (`design/partner-apis.md`) — referenced for consent-aware data sharing context
- `registry-platform` repository — source of the OpenAPI specs

## Notes for synthesis

- The 174-endpoint count is a useful signal for the entity page characterising the Registry's public surface, but it reflects a snapshot in time; the spec is not yet regenerated per release.
- The note that 96 of 174 endpoints were previously documented (due to manual authoring) is a process detail, not an architectural fact — relevant for tooling context but not for entity pages.
- The Partner API being the "policy-enforcement point for consent-aware data sharing" is a significant architectural role that entity and concept pages should capture.
