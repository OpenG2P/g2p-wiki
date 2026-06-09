# Interview guide — `application-config.portals-deployment`

> **Area:** Application configuration (Helm / commons / values)  ·  **Status:** partial  ·  **Priority:** 24  ·  **Tacit:** yes
> _Generated 2026-06-09 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How are the Registry portals (Staff Portal + Beneficiary/Self-Service Portal) deployed, themed, and wired to auth?**

_Why it matters:_ Multiple Next.js frontends with their own images, theming, INJI SDK, and Keycloak/session config — a common source of first-deploy friction.

_Varies by:_ environment

## What the wiki already knows (don't re-explain this)

- **[[entity-openg2p-registry-gen2-staff-portal-ui]]** (confidence: medium) — The Staff Portal UI is the browser-based operator interface for the OpenG2P Gen 2 social registry. Staff users interact with it to browse and manage registrant records, trigger partner data imports, configure master data, and verify verifiable credentials presented by registrants. It is a Next.js 16 / React 19 application that sits exclusively in front of the Gen 2 backend APIs — it holds no registry data of its own and does not own a database.
- **[[source-gitbook-products-registry-registry-developer-zone-api-documentation-1-1-0-staff-portal-api]]** (confidence: high) — This source is a GitBook page that renders the full Staff Portal API surface for OpenG2P Registry Gen2 v1.1.0 by embedding individual OpenAPI operations from the canonical spec hosted at `https://raw.githubusercontent.com/OpenG2P/openg2p-registry-gen2-apis/1.1.0/docs/openapi/openapi-staff-portal.json`. The page lists approximately 160+ endpoints grouped into ~24 controller namespaces covering the complete admin surface: registry and register configuration, data access and search, change request 
- **[[source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal-api]]** (confidence: high) — This page documents the full set of REST APIs consumed by the OpenG2P Registry Gen2 Staff Portal UI. All endpoints use HTTP POST (except `/ping` which is GET) and are grouped into functional domains: registry configuration, register metadata management, register data access, change requests, intake form metadata and data, ingestion configuration and data, outgestion configuration, documents, verifications, VC configuration, and UI helpers. The API spec is defined in the `openg2p-registry-gen2-ap

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. What portal deployment / theming / auth-wiring steps do you always have to fix by hand?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **environment**.

## Artifacts to attach (worth more than memory)

- [ ] portal deployment + theme config from a real site

## Why this surfaced (evidence)

- _(contradictions)_ gen2-core-deployed-service-vs-library
- _(contradictions)_ farmer-registry-service-count-vs-base-topology
- _(contradictions)_ partner-api-owning-repo-gen2-core-vs-gen2-apis
- _(contradictions)_ registry-service-count-5-vs-6-bene-portal
- _(contradictions)_ staff-portal-api-all-post-vs-ping-get-exception

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=application-config.portals-deployment area=application-config priority=24 tacit=true -->
