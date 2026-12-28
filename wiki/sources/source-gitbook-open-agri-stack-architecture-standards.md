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
  - interoperability
  - dci
  - consent
  - security
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 46a3403f70497015582a4d354cb92c26879535f56ebfbc9017b72ff4753d0d3b
source_urls:
  - 'https://docs.openg2p.org/products/open-agri-stack/architecture/standards'
---
## Origin

GitBook page at `open-agri-stack/architecture/standards.md` in the OpenG2P documentation repository. Covers the standards OpenAgriStack (OAS) follows, area by area, across all its components.

## Summary

OpenAgriStack is built from many OpenG2P components — the Registry Platform (and the Farmer, Crop Sown, and Livestock registries built on it), Composite partner entry point, Consent Manager, Partner Management, Catalogue/MDS, Approval Workflow Engine, Keycloak, Audit Manager, Inji Certify, ODK Central, and cluster networking (Istio/Nginx). The document catalogues each standard by area, assigning a status of Used, Partly, Own (custom format), or To explore. Key adopted standards include DCI (Digital Convergence Initiative) for registry search APIs, OpenAPI 3 for all service descriptions, JWS/JWK/JWKS for request signing and key management, OAuth 2.0 and OpenID Connect for authentication, W3C Verifiable Credentials and OpenID4VCI for credential issuance, W3C SKOS and DCAT for catalogue publishing, CloudEvents 1.0 for audit events, and ISO 8601 for dates. Several areas use OAS-own formats — notably the Composite partner API body, consent object claims, crop/animal activity record types, and reference data codes — with candidate standards identified for future exploration.

## Key claims

- Registry search APIs across FR, CSR, and LSR use the DCI (SPDCI) signed-envelope API (`sync/search`, `idtype-value`, and `expression` queries); only synchronous search is offered — asynchronous search and subscribe/notify are roadmap items.
- The Farmer Registry record follows the DCI/SPDCI farmer data model partly: adds `FARMER_ID` alongside the national ID (`UIN`) and declared `main_crops`; the DCI model defines more detail than is practical to fill.
- Crop activity, crop season, season-summary, and animal records use OAS-own record types under the `spdci-extensions-agri` namespace — not a published DCI extension; proposing them as a DCI agriculture extension is flagged as future work.
- The Composite partner API (`POST /composite/v1/use-cases/{use_case}/query`) is modelled on the DCI envelope (signed header + message) but the body and response are OAS-own; publishing a JSON Schema / OpenAPI per use case is a roadmap item.
- All partner API calls are signed using JWS (RFC 7515) detached over `{header, message}`; algorithms EdDSA, ES256, RS256 are accepted; `none` and HS* are refused; a single switch (`signature_validation_enabled`) disables checking for testing only.
- Partner Management onboards partners via a `jwks_url` and reads keys from it at call time — no key copying.
- Staff and service authentication uses OAuth 2.0 / OpenID Connect via Keycloak; farmer authentication uses OIDC authorization code with PKCE; the national ID returned by login must match the one on the request exactly.
- Verifiable Credential issuance uses W3C VC Data Model 2.0 and OpenID4VCI; credential status (W3C Bitstring Status List) is implemented in Certify but wiring it to source-record changes is a roadmap item.
- The consent object is a JWT (RFC 7519) signed as JWS with JSON-LD `@context`; claims and vocabulary are OAS-own.
- The Consent Manager follows Kantara Consent Receipt v1.1, ISO/IEC TS 27560, ISO/IEC 29184 for consent records/receipts, and DEPA/Account Aggregator semantics and GDPR principles for subject rights.
- Exchange consent tokens are compact JWS (`typ: consent-token+jwt`) in the spirit of OAuth 2.0 token exchange (RFC 8693) but are not an implementation of it; `sub` is an object, so standard JWT validators should not be used directly.
- Purpose codes and access policies are OAS-own models today; W3C DPV (purposes) and W3C ODRL (policies) are flagged for exploration.
- The public catalogue exposes reference-data lists as W3C SKOS concept schemes (JSON-LD) and dataset descriptions as W3C DCAT (DCAT-AP style), both opt-in for public, versioned lists.
- Administrative area codes use OCHA COD-AB P-codes (e.g., `ET040611`); country codes use ISO 3166-1 alpha-3; geospatial shapes use GeoJSON (RFC 7946).
- The commons-services layer installs a W3C WebSub hub; the catalogue points at it; the registry platform can publish to it but its chart does not configure it yet — registry consumers poll via DCI search until wired.
- Audit events use CloudEvents 1.0; distributed tracing (W3C Trace Context, OpenTelemetry) is not yet implemented — hops are linked today only by request IDs in logs and audit events.
- Object storage uses the Amazon S3 API (replacing MinIO) in-cluster; CM stores consent evidence in bucket `consent-evidence`.
- Units (hectares, quintals) and Ethiopian calendar conversion are OAS-own; UCUM unit codes are flagged for exploration.
- Activity register lifecycle statuses (`active`, `superseded`, `voided`) are mapped against HL7 FHIR statuses (`amended`, `entered-in-error`) as an inspiration, not a full implementation.
- For agricultural reference data codes (crops, pests, breeds, soil, etc.) the preferred future direction is standard-agnostic: each country picks its standard, the catalogue carries it, and cross-standard mappings are expressed as SKOS `skos:exactMatch` / `skos:closeMatch`.

## Terminology introduced

- **RP (Registry Platform)** — the base platform from which FR, CSR, and LSR are built.
- **FR (Farmer Registry)** — registry of farmer records built on RP.
- **CSR (Crop Sown Registry)** — registry of crop-sowing activity records built on RP.
- **LSR (Livestock Registry)** — registry of animal records built on RP.
- **Composite** — the partner entry-point service that routes and enforces consent across registries.
- **CM (Consent Manager)** — manages consent collection, validation, and exchange tokens.
- **PM (Partner Management)** — manages partner onboarding, keys, and policies.
- **Catalogue / MDS (Master Data Service)** — manages reference data lists, geographic boundaries, and public catalogue APIs.
- **AWE (Approval Workflow Engine)** — handles approval workflows.
- **DCI (Digital Convergence Initiative)** — the SPDCI registry API standard used for signed-envelope registry search.
- **FARMER_ID** — OAS-own farmer identifier (prefixed `FR-…`) issued by the Farmer Registry and linked to the national ID; used to identify a farmer across OAS.
- **spdci-extensions-agri** — OAS-own namespace for crop and animal DCI record extensions (not a published DCI extension).
- **Exchange CM / department CM** — Consent Manager roles in the OAS exchange architecture; the Exchange CM signs short-lived consent tokens consumed by department CMs.
- **Exchange consent token (receipt)** — a compact JWS token (`typ: consent-token+jwt`) issued by the Exchange CM per registry grant; called "receipt" in the API and settings.
- **Plausibility rules** — JSON Logic rules (warn or block) evaluated over an activity payload and context, run by a built-in evaluator in the registry platform.
- **Data scope catalogue** — each registry's versioned catalogue of named field groups (scopes) used to enforce consent.
- **WebSub hub** — W3C WebSub hub installed by commons-services at `websub.<baseDomain>`; registry and catalogue can publish change events to it.
- **Country pack** — a bundle of reference data (geography, agricultural codes, etc.) for a specific country (e.g., Ethiopia pack in `openg2p-data`).
- **Status values: Used / Partly / Own / To explore / Supported, not deployed** — the five-state classification system this document uses for each standard.

## Cross-references

- OpenAgriStack (OAS) overall architecture and README
- Consent Manager design — standards and best practices page
- Consent Manager — consent collection and national ID authentication
- Consent Manager — exchange consent tokens design
- Registry Platform — VC issuance (Inji Certify integration)
- Registry Platform — data scopes design
- Master Data Service — public catalogue (SKOS and DCAT endpoints)
- Master Data Service — country packs (sources and licence)
- Master Data Service — MDS standards page
- Composite — rate limiting design
- Composite — OAN interoperability roadmap
- OpenG2P deployment model
- Networking and gateway (API Gateway / Istio / Nginx)
- Audit Manager
- OpenAgriStack Roadmap
- openg2p-data repository (country pack: `packs/ETH/domains/agriculture`)

## Notes for synthesis

- The document makes a clear distinction between what is **currently deployed** and what is **roadmap** — synthesis passes on entity pages for RP, CM, Composite, and MDS should respect these distinctions and not conflate planned with current.
- WebSub is noted as "supported, not deployed" for the registry platform specifically — the hub is installed, but the chart doesn't wire publishers. This is a potential source of confusion if entity pages for RP describe outgestion capabilities without noting the gap.
- Exchange consent tokens are explicitly noted as being *in the spirit of* RFC 8693 (OAuth token exchange) but not an implementation — synthesis should not describe them as standard token exchange.
- The agricultural dataset standards section is explicitly marked TODO and unresolved — the preferred future direction (standard-agnostic, country-picks) is stated as an intent, not a decision. Entity or concept pages should flag this as open.
- Credential status (Bitstring Status List) is "partly" — Certify keeps the list but using it on record changes is roadmap; this nuance should be captured in any VC issuance entity page.
- DPV and ODRL for purposes and policies are "To explore" — if any other source describes them as implemented, that would be a contradiction.
- The document references several cross-linked pages (CM standards, exchange consent tokens, data scopes, public catalogue, MDS standards, networking, audit manager) that should each be checked for consistency with the claims here.

## Links in the source

- [openg2p-data](https://github.com/OpenG2P/openg2p-data)
