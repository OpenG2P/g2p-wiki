---
title: OpenG2P Registry — API Documentation README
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
  - verifiable-credentials
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: baf607a7ac7a11fa01a714e1fb970ef388f1362fc9305c8abd110befde668623
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/api-documentation
---
## Origin

GitBook page at `products/registry/registry/developer-zone/api-documentation/README.md` in the OpenG2P documentation repository; describes the three API surfaces of the OpenG2P Registry and how the reference documentation is maintained.

## Summary

The OpenG2P Registry exposes three distinct REST API surfaces — Staff Portal API, Partner API, and Agent Portal API — all generated from OpenAPI specs published in the `registry-platform` GitHub repository. The source notes that `registry-platform` has moved from GitLab to GitHub. A single reference version tracks the `develop` branch; per-release snapshots were removed because the committed spec was byte-identical across `develop`, `1.1.0`, and `v1.0.0`. The reference pages are regenerated via a shell script (`tools/gen-openapi-pages.sh`) to ensure completeness — hand-editing had allowed the reference to fall to only 96 of 174 endpoints. Frozen per-release snapshots become meaningful only once the CI pipeline regenerates the spec on each release.

## Key claims

- The canonical OpenAPI spec source is `github.com/OpenG2P/registry-platform/tree/develop/apis/docs/openapi`.
- Three API surfaces exist: **Staff Portal API** (registry config, records, change requests, intake forms, search), **Partner API** (external integration, data ingestion, DCI-compliant search, consent-aware data sharing), and **Agent Portal API** (VC issuance and verification at service counters).
- The Partner API is described as the policy-enforcement point for consent-aware data sharing.
- The Agent Portal API is called by agents signed into the Keycloak `agent` realm; issuance requires `register:issue_credential` permission and verification requires `register:verify_credential`.
- Agent Portal API features are toggled individually in the Helm chart: `agentPortalApi.vcIssuance`, `agentPortalApi.walletIssuance`, `agentPortalApi.vcVerification`; routes whose feature flag is off are not served.
- The correct credential-issuance call order is: `get_vc_types` → `lookup_beneficiary` → `start_authentication` → `get_authentication_status` → `issue_vc` or `create_wallet_offer`.
- Running `bash tools/gen-openapi-pages.sh` regenerates the full GitBook operation block list from the spec; it must be re-run after adding or removing routes.
- The total API surface is 174 endpoints.
- Frozen per-release API references require [`apis/scripts/generate_openapi.py`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/scripts/generate_openapi.py) to run in CI before they become meaningful.

## Terminology introduced

- **Staff Portal API** — API surface consumed by the Registry Staff Portal UI.
- **Partner API** — API surface for external system integration with consent-aware data-sharing enforcement.
- **Agent Portal API** — API surface used by agents at service counters for VC issuance and verification.
- **`agentPortalApi.vcIssuance` / `agentPortalApi.walletIssuance` / `agentPortalApi.vcVerification`** — Helm chart feature flags controlling which Agent Portal routes are served.
- **`create_wallet_offer`** — Agent Portal endpoint for issuing a credential into a beneficiary's mobile wallet.
- **`verify_vc`** — Agent Portal endpoint for verifying a credential QR.
- **`gen-openapi-pages.sh`** — shell script that regenerates GitBook OpenAPI operation blocks from the spec.

## Cross-references

- `registry-platform` GitHub repository ([`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform))
- Staff Portal API page (`staff-portal-api.md`)
- Partner API page (`partner-api.md`) and Partner APIs design page
- Agent Portal API page (`agent-portal-api.md`)
- Verifiable Credentials / VC Issuance platform service
- Keycloak (authentication / `agent` realm)
- DCI (Digital Convergence Initiative) sync-search protocol
- Helm chart for `registry-platform`

## Notes for synthesis

- The claim that the spec is "byte-identical" across `develop`, `1.1.0`, and `v1.0.0` suggests the versioning workflow was not yet wired into CI at the time this was written; synthesis passes should verify whether [`generate_openapi.py`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/scripts/generate_openapi.py) now runs in CI before treating per-release snapshots as reliable.
- The source emphasises that manual maintenance of the reference silently dropped coverage from 174 to 96 endpoints — a useful cautionary data point about the reliability of hand-maintained API docs in this project.
- The Agent Portal API issuance flow order is explicitly stated here and is not obvious from the spec alone; entity synthesis for the Agent Portal should carry this call-order constraint.
- The Partner API's role as the consent-enforcement point is stated in passing; entity synthesis should cross-reference the `design/partner-apis.md` page for the full policy model.

## Links in the source

- [registry-platform](https://github.com/OpenG2P/registry-platform/tree/develop/apis/docs/openapi)
