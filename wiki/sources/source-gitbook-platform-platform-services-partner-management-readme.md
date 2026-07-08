---
title: Partner Management README
type: source
slug: source-gitbook-platform-platform-services-partner-management-readme
sources:
  - gitbook/platform/platform-services/partner-management/README.md
related:
  - entity-awe
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-partner-management
tags:
  - partner-management
  - platform-services
  - public-keys
  - jwks
  - openg2p-commons
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c98ab9910837a2824cf89d62dc8976cc40ea88de077f663fb42305c96c8bae60
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/partner-management/README.md`, the top-level README for the Partner Management platform service.

## Summary

Partner Management is OpenG2P's centralised registry for partners and their public keys, part of the `openg2p-commons-services` shared platform layer. It was created to consolidate two previously disconnected partner-key stores — one in g2p-bridge/openg2p-fastapi-common (static, Helm-seeded) and one in consent-manager (richer model with an approval flow) — into a single system of record. In v1 the service is admin-operated (not partner self-service), supports a simple `created → active → disabled` lifecycle, allows zero-downtime key rotation, and exposes unauthenticated key-fetch and JWKS endpoints on the cluster-internal gateway. The data model already reserves an `awe_request_id` field for future Approval Workflow Engine integration.

## Key claims

- Partner Management is the single system of record for partner public keys across all OpenG2P modules; consuming modules no longer maintain their own partner tables.
- Before this service existed, partner keys were split between g2p-bridge/openg2p-fastapi-common (static, no admin API) and consent-manager (approval flow, JWKS endpoint).
- Partners move through a three-state lifecycle: `created` → `active` → `disabled`; keys are served only while the partner is `active`.
- Key rotation supports overlapping old and new active keys for zero-downtime transitions.
- Key-fetch APIs are unauthenticated (public-key material only) and exposed on the cluster-internal gateway.
- The service is built on `openg2p-fastapi-common` with `openg2p-fastapi-auth` for staff-realm JWT validation.
- Deployed as `commons-services-pm-*` under the `openg2p-commons-services` umbrella.
- An `awe_request_id` field is reserved in the data model for a future Approval Workflow Engine integration, which is not present in v1.

## Terminology introduced

- **Partner** — an external party registered in OpenG2P with an identity (`partner_id`), name, description, and one or more public keys.
- **Partner Management** — the platform service that owns the partner registry and key store.
- **openg2p-commons-services** — the shared platform-services layer in which Partner Management is installed.
- **AWE (Approval Workflow Engine)** — a future integration point for richer approval flows; reserved via `awe_request_id` but not yet connected in v1.
- **JWKS endpoint** — a per-partner JSON Web Key Set view exposed by the key-fetch API.
- **kid** — key identifier used to fetch a specific key within a partner's key set.

## Cross-references

- g2p-bridge (consumes partner keys from this service)
- consent-manager (previously maintained its own partner/key model; now a consumer)
- openg2p-fastapi-common (framework the backend services are built on)
- openg2p-fastapi-auth (used for staff-realm JWT validation)
- Approval Workflow Engine (AWE) — future integration, not yet implemented

## Notes for synthesis

- The consolidation story (two disconnected stores → one system of record) is the primary rationale and should be surfaced prominently in any entity page.
- The `awe_request_id` reservation is a forward-looking design signal worth noting in the entity's Rationale or State and lifecycle section.
- Sub-pages referenced (Versions, Functional Specifications, API Reference, Technical Architecture, Integration, Deployment, Testing) are separate source documents that will provide deeper detail; this README is intentionally high-level.
- The admin-only (non-self-service) constraint in v1 is explicitly scoped — flag as potentially outdated once later versions are ingested.
