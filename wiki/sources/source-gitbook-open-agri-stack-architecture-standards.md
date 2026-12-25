---
title: 'OpenAgriStack Architecture: Standards'
type: source
slug: source-gitbook-open-agri-stack-architecture-standards
sources:
  - gitbook/open-agri-stack/architecture/standards.md
related: []
tags:
  - open-agri-stack
  - standards
  - dci
  - consent
  - security
  - interoperability
  - catalogues
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 5eff41f567cb406303751cf5094be8f1e4ff7fb1fd9f588220dd24ee20e5c1ed
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/architecture/standards
---
## Origin

GitBook page at `open-agri-stack/architecture/standards.md` in the OpenG2P documentation repository, covering standards adopted across all OpenAgriStack components.

## Summary

This page is a comprehensive standards inventory for OpenAgriStack (OAS), organised into six domains: data exchange, security/identity/trust, consent and data-share policy, catalogues and reference data, records/time/measures, and operations. Each entry records a component scope, the standard applied, and a status (Used, Partly, Own, To explore, or Supported-not-deployed). DCI (Digital Convergence Initiative) is the foundational registry search and data-model standard, used synchronously but not yet asynchronously or with subscribe/notify. Many security standards (JWS, JWKS, OAuth 2.0, OIDC, W3C VCs) are fully in use; several governance standards (W3C DPV, ODRL, DCAT for registries) are marked "To explore." A large TODO block explicitly defers evaluation of agricultural dataset standards (crop, livestock, soil, etc.) to a future country-agnostic, standard-agnostic catalogue design.

## Key claims

- OAS uses DCI synchronous `sync/search` with signed envelopes across all registries (FR, CSR, LSR) and the Composite; asynchronous search and subscribe/notify are not implemented and are on the roadmap.
- The Farmer Registry follows most of the DCI farmer data model but adds its own `FARMER_ID` identifier (prefix `FR-…`) alongside the national ID (`UIN`) and declares `main_crops`; status is "Partly."
- Crop activity, crop season, and crop season-summary records use own record types under the `spdci-extensions-agri` namespace — not a published DCI extension; proposal to submit them as a DCI agriculture extension is flagged as roadmap.
- The Composite partner API (`POST /composite/v1/use-cases/{use_case}/query`) is modelled on the DCI signed envelope structure but its body, parameters, and response format are own; a JSON Schema per use case is yet to be published.
- W3C WebSub hub is installed (`websub.<baseDomain>`, G2P-5770) and the catalogue publishes to it, but the registry platform chart does not configure a hub URL — registry consumers poll via DCI search until wired: flagged as roadmap.
- All partner API calls are JWS-signed (detached, EdDSA / ES256 / RS256); `none` and HS* algorithms are refused; one flag (`signature_validation_enabled`) disables verification for testing only.
- Partner Management stores partners' JWKS URLs and reads keys from them directly; no key copying takes place.
- OAuth 2.0 / OpenID Connect (client credentials) is used for all service-to-service and staff authentication via Keycloak; farmer authentication at consent time uses OIDC authorization code with PKCE.
- W3C Verifiable Credentials (v2.0) and OpenID4VCI are in use for VC issuance via Inji Certify and the agent portal; W3C Bitstring Status List is partly implemented but revocation on record change is roadmap.
- Consent records and receipts follow Kantara Consent Receipt v1.1, ISO/IEC TS 27560, and ISO/IEC 29184; DEPA/Account Aggregator semantics are followed for granular, revocable, time-bound consents.
- Exchange consent tokens are compact JWS (`typ: consent-token+jwt`) inspired by OAuth 2.0 token exchange (RFC 8693) but with own claims; `sub` is an object, so a standard JWT validator must not be used.
- Public catalogue list exports follow W3C SKOS (JSON-LD); catalogue dataset descriptions follow W3C DCAT (DCAT-AP style); both are opt-in per list.
- Administrative area codes use OCHA COD-AB P-codes; country codes use ISO 3166-1 alpha-3; dates everywhere are ISO 8601.
- Audit events follow CloudEvents 1.0; deployment uses Kubernetes, Helm, and OCI container images; object storage uses the Amazon S3 API.
- Plausibility rules over activity registers are expressed in JSON Logic; payload validation uses JSON Schema per activity type.
- W3C DPV (purposes) and ODRL (access policies) are explicitly marked "To explore" — current purpose codes and policy models are own.
- OpenTelemetry / W3C Trace Context are "To explore" — today hops are linked only by request ID in logs and audit events.
- Agricultural dataset standards (AGROVOC, BBCH, EPPO, DAD-IS, UCUM, etc.) are deferred with a TODO; preferred future direction is standard-agnostic catalogues where the country picks the standard per dataset.

## Terminology introduced

- **OAS** — OpenAgriStack, the full agricultural stack built from OpenG2P components.
- **RP** — Registry Platform, the base platform hosting FR, CSR, and LSR.
- **FR** — Farmer Registry.
- **CSR** — Crop Sown Registry.
- **LSR** — Livestock Registry.
- **Composite** — The partner entry-point service that aggregates registry queries under a single signed API.
- **CM** — Consent Manager.
- **PM** — Partner Management.
- **MDS** — Master Data Service (also called the Catalogue).
- **AWE** — Approval Workflow Engine.
- **DCI** — Digital Convergence Initiative; the registry search and data-model standard followed by OAS.
- **SPDCI** — DCI extension namespace (`spdci-extensions-dci`, `spdci-extensions-agri`) used for OAS record types.
- **FARMER_ID** — OAS's own farmer identifier (prefix `FR-…`), issued by the Farmer Registry and linked to but distinct from the national ID.
- **spdci-extensions-agri** — Own namespace for crop and livestock DCI record types not yet published as a DCI extension.
- **Exchange consent token** — A short-lived JWS token (called a "receipt" in the API) signed by an Exchange CM and verified offline by department CMs; conceptually related to OAuth 2.0 token exchange but not an implementation of it.
- **WebSub hub** — W3C WebSub hub installed at `websub.<baseDomain>` for registry and catalogue publish/subscribe; not yet wired to registry outgestion.
- **FARMER_ID** — See above; the cross-registry farmer identifier.
- **consent-evidence bucket** — S3 bucket used by the Consent Manager to store consent evidence artefacts.

## Cross-references

- OpenAgriStack (OAS) and its registries: Farmer Registry, Crop Sown Registry, Livestock Registry
- Composite partner entry-point service
- Consent Manager (CM)
- Partner Management (PM)
- Master Data Service / Catalogue (MDS)
- Approval Workflow Engine (AWE)
- Keycloak (identity provider)
- Audit Manager
- Inji Certify (VC issuance)
- ODK Central (field capture)
- eSignet (farmer national-ID login)
- DCI / SPDCI standards body
- W3C WebSub, W3C SKOS, W3C DCAT, W3C Verifiable Credentials, W3C DPV, W3C ODRL, W3C Trace Context
- OpenTelemetry
- CloudEvents 1.0
- Kantara Consent Receipt, ISO/IEC TS 27560, ISO/IEC 29184
- DEPA / Account Aggregator consent semantics
- OpenID4VCI, OpenID Connect, OAuth 2.0
- W3C Bitstring Status List
- JSON Schema, JSON Logic
- OCHA COD-AB P-codes
- ISO 8601, ISO 3166-1
- Kubernetes, Helm, OCI, Amazon S3 API
- Beckn protocol (OAN network layer, outside OAS registries)
- FAO AGROVOC, EPPO, DAD-IS, BBCH, UCUM and other agricultural dataset standard candidates (deferred)

## Notes for synthesis

- The "To explore" column represents deliberate known gaps; entity pages for Composite, CM, MDS, and RP should note which standards are aspirational vs. implemented.
- WebSub is a split-state standard: hub is running but registry publishers are not wired — any entity page for the Registry Platform or Composite should flag this operational gap explicitly.
- Exchange consent tokens have a semantic trap: `sub` is an object, making standard JWT validators unsafe; the CM entity page should call this out.
- The agricultural dataset standards TODO is explicitly unresolved and large; a research-queue entry may be warranted to track when the evaluation is done.
- Crop/livestock DCI extension proposal (spdci-extensions-agri) is roadmap, not implemented — synthesis passes should not describe it as an adopted DCI extension.
- The Ethiopian calendar conversion is own code with no external standard; synthesis of the CSR entity should note this as a localisation dependency.
- The Composite's JSON Schema per use case is not yet published — a gap worth tracking.

## Links in the source

- [openg2p-data](https://github.com/OpenG2P/openg2p-data)
