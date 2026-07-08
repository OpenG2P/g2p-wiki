# Interview guide — `application-config.portals-deployment`

> **Area:** Application configuration (Helm / commons / values)  ·  **Status:** partial  ·  **Priority:** 16  ·  **Tacit:** yes
> _Generated 2026-07-08 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How are the Registry portals (Staff Portal + Beneficiary/Self-Service Portal) deployed, themed, and wired to auth?**

_Why it matters:_ Multiple Next.js frontends with their own images, theming, INJI SDK, and Keycloak/session config — a common source of first-deploy friction.

_Varies by:_ environment

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-registry-developer-zone-api-documentation-1-1-0-staff-portal-api]]** (confidence: high) — This page is the v1.1.0 reference documentation for the OpenG2P Registry Gen2 Staff Portal API. It is structured entirely as a rendered OpenAPI spec — each `{% openapi-operation %}` directive pulls a single endpoint from the canonical JSON spec hosted on GitHub. The API spans roughly 150+ POST endpoints across approximately 25 controller groups, covering the full lifecycle of registry administration: configuration and theming, register and section/tab metadata management, data ingestion and outg
- **[[source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal-api]]** (confidence: high) — This page is a GitBook rendering of the complete OpenAPI specification for the Registry Gen2 Staff Portal backend. It lists every POST endpoint (plus one GET `/ping` health check) across eleven controller groups: `registry-config`, `register-metadata`, `intake-form-metadata`, `intake-form-data`, `verifications`, `documents`, `attributes`, `ui_helper`, `outgestion-config`, `ingestion-data`, `ingestion-config`, `register-data`, and `change-requests`. The page is entirely a façade — it contains no 
- **[[source-gitbook-products-registry-registry-design-dynamic-languages]]** (confidence: high) — This document specifies the design for making the Registry Staff Portal's language configuration fully dynamic — allowing admins to add locales and upload translation files from the admin UI after deployment, with no container rebuild, restart, or environment-variable change required. The approach follows the existing `registry-config` / `registry-theme` pattern: the backend becomes the source of truth for language metadata and translation bundles, the Next.js server caches them with `unstable_c

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. What portal deployment / theming / auth-wiring steps do you always have to fix by hand?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **environment**.

## Artifacts to attach (worth more than memory)

- [ ] portal deployment + theme config from a real site

## Why this surfaced (evidence)

- _(contradictions)_ pbms-staff-portal-api-endpoint-count
- _(contradictions)_ registry-base-platform-api-surface-count
- _(contradictions)_ openg2p-awe-chart-audit-manager-vs-approval-engine

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=application-config.portals-deployment area=application-config priority=16 tacit=true -->
