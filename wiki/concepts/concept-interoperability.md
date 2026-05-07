---
title: Interoperability Standards in OpenG2P
type: concept
slug: concept-interoperability
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-partner.json
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
related:
  - concept-openg2p-platform
  - concept-partner-ingest-pipeline
  - concept-registry-gen2-architecture
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-staff-portal-ui
tags:
  - interoperability
  - dci
  - g2p-connect
  - govstack
  - iudx
  - dpg
  - standards
  - vc
  - did
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/docs/openapi/openapi-partner.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-standards/blob/61df448e32ee2d63f8b16fd3fcaefd135ffce90e/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/.env.example
---
## Definition

Interoperability is a foundational design principle of OpenG2P. The platform has implemented open standards from three bodies — G2P Connect (active participation and implementation), DCI (Digital Convergence Initiative — sync-search envelope protocol and DCI-VC data model in the Registry), and GovStack Building Block specifications. The Registry Gen 2 explicitly surfaces a DCI-compliant endpoint (`POST /dci/registry/sync/search`) using `DciSearchRequestEnvelope`/`DciSearchResponseEnvelope` schemas, and defaults the partner ingest data model to DCI-VC (`?data_model=dcivc`). Payload formatting for all standardised wire formats is centralised in the `openg2p-registry-gen2-standards` Jinja template library, independently versioned from the API services so that standards evolution does not force API redeployments. The Staff Portal UI implements client-side verifiable credential verification via INJI SDK and a `did:web:` DID, placing the portal in the W3C DID/VC ecosystem. OpenG2P has also integrated with IUDX (India Urban Data Exchange) via a custom adaptor pattern.

## Where it appears

- [[source-gitbook-interoperability]] — platform-level commitment to open standards; active participation in G2P Connect, DCI, and GovStack; interoperability as a foundational principle
- [[entity-openg2p-registry-gen2-apis]] — `POST /dci/registry/sync/search` DCI sync-search envelope; `DciSearchRequestEnvelope`/`DciSearchResponseEnvelope`; `?data_model=dcivc` as default partner ingest path
- [[entity-openg2p-registry-gen2-standards]] — Jinja template library for standards-based payload formatting; independently versioned; repository description explicitly states "Templates for Payloads based on standards"
- [[entity-openg2p-registry-gen2-core]] — template-driven transformation step at Stage 2 of the ingest pipeline consumes templates from the standards library
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — `PARTNER_INGEST_URL` defaults to `?data_model=dcivc`; `inji-sdk` and `@sd-jwt/decode` for client-side VP decode; `VP_CLIENT_ID` configured as a `did:web:` DID
- [[source-gitbook-data-share-openg2p-iudx]] — IUDX integration: custom adaptor pattern; providers write adaptors fetching OpenG2P data and publishing under IUDX access policies; urban data sharing use case

## Variants and decisions

- **DCI vs G2P Connect boundary**: Both are implemented but their exact boundary in OpenG2P is not fully documented in available sources. DCI appears to govern the registry search/sync protocol and VC data models; G2P Connect appears to cover the broader payment and programme management interoperability layer.
- **Template library for standards isolation**: Payload format standards are encoded in a standalone Jinja template library, not hardcoded in API service code. When a standard updates its schema, only the template library needs updating — not the API services. This is the platform's primary durability mechanism for standards compliance.
- **DID-based relying party in the browser**: The Staff Portal UI acts as a DID-based relying party for VP verification, with the `did:web:` DID configured as `VP_CLIENT_ID`. This means VC verification flow is tied to a published DID document and requires the portal host to serve a `/.well-known/did.json` endpoint.
- **IUDX as external data-sharing layer**: IUDX integration uses a custom adaptor pattern rather than a native integration. Providers write thin adaptors that fetch OpenG2P data and publish it under IUDX's access-control policies, keeping the OpenG2P internals decoupled from IUDX's protocols.

## Related concepts

- [[concept-partner-ingest-pipeline]] — DCI envelope and DCI-VC data model used in the ingest pipeline
- [[concept-openg2p-platform]] — DPG/DPI positioning enabled by open standards implementation
- [[entity-openg2p-registry-gen2-standards]] — the Jinja template library that operationalises standards compliance
