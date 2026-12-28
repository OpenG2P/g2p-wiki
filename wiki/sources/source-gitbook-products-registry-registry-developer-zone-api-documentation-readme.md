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
  - openapi
  - staff-portal
  - partner-api
  - agent-portal
  - developer-zone
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 4a46752b97d1c08039ab246e3438871e0e3b0de5ead559b13d28ba12a6844fdd
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/api-documentation
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/developer-zone/api-documentation/README.md`, part of the OpenG2P Registry developer zone. Source code referenced at [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform).

## Summary

The OpenG2P Registry exposes three distinct API surfaces — Staff Portal API, Partner API, and Agent Portal API — all generated from OpenAPI specs published in the `registry-platform` repository under [`apis/docs/openapi`](https://github.com/OpenG2P/registry-platform/tree/develop/apis/docs/openapi). The reference pages are auto-generated via a shell script (`tools/gen-openapi-pages.sh`) to prevent documentation drift (a previous manual approach left 96 of 174 endpoints documented). Currently only the `develop` branch is tracked, as per-release snapshots were identical at all version tags; versioned snapshots will become meaningful once CI regenerates the spec on each release.

## Key claims

- OpenG2P Registry has exactly three API surfaces: Staff Portal API, Partner API, and Agent Portal API.
- All API reference pages are generated from OpenAPI specs in the `registry-platform` repo; request/response schemas come directly from the spec.
- A generation script `tools/gen-openapi-pages.sh` re-emits every operation from the spec to keep the GitBook pages complete.
- Manual documentation previously resulted in only 96 of 174 endpoints being documented; the automated approach eliminates this drift.
- The Partner API is the policy-enforcement point for consent-aware data sharing.
- The Agent Portal API is used at service counters to issue and verify verifiable credentials.
- Agent Portal API features are individually toggled in the Helm chart (`agentPortalApi.vcIssuance`, `agentPortalApi.walletIssuance`, `agentPortalApi.vcVerification`); disabled features are not served.
- The Agent Portal API credential issuance flow follows a fixed call order: `get_vc_types` → `lookup_beneficiary` → `start_authentication` → `get_authentication_status` → `issue_vc` or `create_wallet_offer`.
- Agent Portal API callers must authenticate via Keycloak `agent` realm; `register:issue_credential` permission is required for issuance, `register:verify_credential` for verification.
- Currently only one version of the reference exists (tracking `develop`); the OpenAPI spec was byte-identical across `develop`, `1.1.0`, and `v1.0.0`.

## Terminology introduced

- **Staff Portal API** — REST APIs consumed by the Registry Staff Portal UI for registry configuration, record management, change requests, intake forms, and search.
- **Partner API** — REST APIs for external system integration, covering data ingestion and DCI-compliant search; serves as the policy-enforcement point for consent-aware data sharing.
- **Agent Portal API** — REST APIs used at service counters by agents to issue verifiable credentials (printed card or mobile wallet) and verify credential QR codes.
- **DCI-compliant search** — search capability following the DCI (Digital Convergence Initiative) sync-search protocol, exposed via the Partner API.
- **`gen-openapi-pages.sh`** — shell script that re-generates GitBook `openapi-operation` blocks from the OpenAPI spec to keep the reference complete.

## Cross-references

- `registry-platform` GitHub repository (OpenG2P/registry-platform, develop branch)
- OpenAPI specs at `registry-platform/apis/docs/openapi`
- Registry Staff Portal UI
- Partner APIs design documentation (`registry/design/partner-apis.md`)
- Verifiable Credentials / VC Issuance platform service
- Keycloak (identity/auth, `agent` realm)
- DCI (Digital Convergence Initiative) sync-search protocol
- Helm chart for registry-platform (`agentPortalApi.*` feature flags)

## Notes for synthesis

- The 96/174 endpoint gap highlights a known documentation quality problem that was resolved by automation; this is a useful data point about the project's documentation maturity.
- The Agent Portal API feature-flag pattern (Helm chart switches per route group) is an unusual deployment detail worth capturing in an entity page for the registry.
- The fixed call order for VC issuance (`get_vc_types` → `lookup_beneficiary` → `start_authentication` → `get_authentication_status` → `issue_vc`/`create_wallet_offer`) describes a mini state machine that belongs in a flow page or entity state-machine section.
- The note about per-release spec snapshots being identical suggests the OpenAPI spec generation in CI is not yet wired up; this is a gap worth tracking.
- The [`apis/scripts/generate_openapi.py`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/scripts/generate_openapi.py) script is mentioned as the future mechanism for per-release spec generation but is not yet running in CI.
