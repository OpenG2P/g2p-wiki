---
title: Registry API Documentation Overview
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
  - staff-portal
  - partner-api
  - agent-portal
  - openapi
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 89cb69e0b7efc868f70818f5511d27a81f352eb2613f405d61b46d931f90555c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/README.md`, part of the OpenG2P Registry developer documentation.

## Summary

The OpenG2P Registry exposes three distinct API surfaces — Staff Portal API, Partner API, and Agent Portal API — all generated from OpenAPI specs in the `registry-platform` repository (now hosted at github.com/OpenG2P/registry-platform). The reference pages render live from those specs so request/response schemas are always authoritative from the spec itself. A `gen-openapi-pages.sh` script regenerates the GitBook operation blocks to prevent documentation drift; prior manual editing caused the reference to fall to 96 of 174 endpoints. Per-release API snapshots were removed because the spec was byte-identical across `develop`, `1.1.0`, and `v1.0.0`; meaningful frozen snapshots are deferred until CI regenerates the spec on each release via `apis/scripts/generate_openapi.py`.

## Key claims

- The registry-platform source of truth moved to github.com/OpenG2P/registry-platform.
- Three API surfaces exist: Staff Portal API, Partner API, and Agent Portal API.
- All reference pages are generated from OpenAPI specs under `registry-platform/apis/docs/openapi`; schemas are authoritative from the spec, not from GitBook prose.
- The Agent Portal API is feature-flag gated per Helm chart values: `agentPortalApi.vcIssuance`, `agentPortalApi.walletIssuance`, and `agentPortalApi.vcVerification`; a route whose flag is off is not served.
- Agent Portal callers authenticate via Keycloak `agent` realm; issuance requires `register:issue_credential`, verification requires `register:verify_credential`.
- The mandatory call sequence for credential issuance is: `get_vc_types` → `lookup_beneficiary` → `start_authentication` → `get_authentication_status` → `issue_vc` (or `create_wallet_offer`).
- Running `bash tools/gen-openapi-pages.sh` after route changes regenerates all operation blocks from the spec; manual editing previously caused 78 of 174 endpoints to go missing from the reference.
- Per-release snapshots were removed because the spec was byte-identical across `develop`, `1.1.0`, and `v1.0.0`; snapshots become meaningful once `apis/scripts/generate_openapi.py` runs in CI.

## Terminology introduced

- **Staff Portal API** — REST API consumed by the Registry Staff Portal UI for registry configuration, record management, change requests, intake forms, and search.
- **Partner API** — REST API for external system integration including data ingestion and DCI-compliant search; the policy-enforcement point for consent-aware data sharing.
- **Agent Portal API** — REST API used by the Agent Portal UI at a service counter for verifiable credential issuance (to printed card or mobile wallet) and QR credential verification.
- **`gen-openapi-pages.sh`** — shell script that re-emits every OpenAPI operation block into GitBook reference pages to prevent manual-edit drift.

## Cross-references

- Registry Staff Portal UI
- Partner APIs / partner integration
- Verifiable Credentials / VC issuance (platform service)
- Keycloak (identity provider, `agent` realm)
- registry-platform repository (github.com/OpenG2P/registry-platform)
- DCI sync-search protocol

## Notes for synthesis

- The move of registry-platform to GitHub is flagged explicitly; entity pages for the registry should reference the new GitHub URL rather than any prior GitLab location.
- The Agent Portal API's feature-flag gating via Helm values is a notable operational detail — routes that are off are simply not served, which matters for integrators expecting a 404 vs. 403 distinction.
- The credential issuance call sequence is an ordered authentication protocol, not simple CRUD; the registry entity page should capture this as a lifecycle or flow note rather than enumerating individual endpoints.
- The gap between 96 and 174 endpoints in prior documentation signals a large, drift-prone API surface; the entity page should point at the OpenAPI spec rather than attempting to enumerate routes.
