---
title: OpenG2P Interoperability Standards
type: concept
slug: concept-openg2p-interoperability
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
related:
  - concept-openg2p-platform
  - concept-registry-gen2-architecture
  - concept-g2p-rpc-envelope
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-staff-portal-ui
tags:
  - interoperability
  - g2p-connect
  - dci
  - govstack
  - inji
  - did
  - vc
  - standards
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-standards/blob/61df448e32ee2d63f8b16fd3fcaefd135ffce90e/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/.env.example
---
## Definition

OpenG2P treats interoperability as a foundational design principle, not a post-hoc integration concern. The platform implements or is implementing a set of open standards governing how it exchanges data with external systems: G2P Connect (programme-to-person data flows), DCI (Digital Convergence Initiative, for registry search), GovStack (building block alignment), and INJI/W3C Verifiable Credentials (for credential presentation and verification). Conformance to these standards enables the platform to function as interoperable Digital Public Infrastructure across national contexts ([[source-gitbook-interoperability]]).

## Where it appears

- [[source-gitbook-interoperability]] — declares interoperability as foundational; lists G2P Connect, DCI, GovStack; notes active participation in working groups
- [[entity-openg2p-registry-gen2-apis]] — implements DCI sync-search envelope protocol (`POST /dci/registry/sync/search`; uses `DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`); partner ingest at `POST /partner/ingest_data`
- [[entity-openg2p-registry-gen2-standards]] — Jinja template library for standardised wire payloads; repository description "Templates for Payloads based on standards"
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — client-side SD-JWT decode (`@sd-jwt/decode`, `@sd-jwt/crypto-browser`) and INJI wallet VP verification (`inji-sdk`); `VP_CLIENT_ID` is a `did:web:` DID; portal acts as relying party in DID-based VP exchange
- [[source-gitbook-data-share-openg2p-iudx]] — custom adaptor pattern integrating OpenG2P with IUDX (India Urban Data Exchange) for urban data sharing under defined access policies

## Variants and decisions

**G2P Connect**: Protocol for government-to-person data exchange flows. OpenG2P actively participates in G2P Connect working groups and implements the protocol in partner API and reporting pipeline. Exact G2P Connect version implemented is not confirmed in ingested sources.

**DCI (Digital Convergence Initiative)**: OpenG2P implements the DCI sync-search envelope protocol, allowing DCI-conformant external systems to search the registry without knowing its internal API schema. The `DciSearchRequestEnvelope` / `DciSearchResponseEnvelope` schemas are used at the `/dci/registry/sync/search` endpoint ([[entity-openg2p-registry-gen2-apis]]).

**GovStack**: OpenG2P aligns with GovStack's building block framework. Which specific building blocks are implemented is not enumerated in ingested sources.

**INJI / Verifiable Credentials**: The staff portal UI includes client-side SD-JWT credential decode and INJI SDK wallet integration. Credential verification happens partly in the browser (decode/presentation) and partly via a backend `VERIFY_SERVICE_URL`. The portal registers a `did:web:` DID as its relying-party identifier (`VP_CLIENT_ID`) ([[entity-openg2p-registry-gen2-staff-portal-ui]]).

**The standards template repo as an independent versioning boundary**: Centralising payload templates in `openg2p-registry-gen2-standards` means that when a standard (G2P Connect, DCI) releases a new version, only the template repo needs updating — not the application services that use the templates. This decouples standard-churn from application-logic churn ([[entity-openg2p-registry-gen2-standards]]).

**IUDX integration**: OpenG2P integrates with IUDX via a custom adaptor pattern where providers write adaptors that fetch OpenG2P data and publish it to IUDX under defined access policies ([[source-gitbook-data-share-openg2p-iudx]]).

**Gaps**: The exact versions of G2P Connect, DCI, and GovStack building blocks that OpenG2P implements are not captured in ingested sources. The standards template library structural files were too sparse to confirm the complete set of protocols covered.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-g2p-rpc-envelope]]
- [[concept-openg2p-iam]]
- [[concept-registry-gen2-architecture]]
