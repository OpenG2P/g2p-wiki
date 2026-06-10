# Interview guide — `application-config.portals-deployment`

> **Area:** Application configuration (Helm / commons / values)  ·  **Status:** partial  ·  **Priority:** 12  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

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

**Q1. "Walk me through the exact sequence of steps to get the Staff Portal talking to Keycloak on a first deploy — which env vars do you set, in what order, and what symptom tells you each step succeeded or failed?**

_Answer:_ 

**Q2. "At what point does the Keycloak realm/client config have to be correct before the portal will even load, and what is the error or blank-screen symptom when it isn't — and how do you distinguish a misconfigured client_id from a wrong redirect URI?**

_Answer:_ 

**Q3. "How do you wire the Beneficiary/Self-Service Portal to INJI Wallet for credential scanning — which env vars or config keys control the SDK endpoint, and what breaks first when the INJI service is unreachable?**

_Answer:_ 

**Q4. "When you need to apply a site-specific theme (logo, colours, custom CSS) to either portal without rebuilding the container image, what is the exact procedure — which API calls or file mounts are involved, and what caching behaviour forces a hard refresh?**

_Answer:_ 

**Q5. "What session or cookie configuration do you have to get right when both portals share the same Keycloak realm — specifically around same-site, secure flags, or session lifetime — and what is the failure mode if you get it wrong?**

_Answer:_ 

**Q6. "Which Next.js environment variables must be set at image build time versus at container start time, and what happens at runtime if a build-time variable is missing or wrong — does the portal fail hard, silently degrade, or show a specific error?**

_Answer:_ 

**Q7. "In a multi-environment setup (dev / staging / prod), what is the most error-prone part of promoting a portal deployment from one environment to the next, and what checklist item do you always wish was automated?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **environment**.

## Artifacts to attach (worth more than memory)

- [ ] portal deployment + theme config from a real site

## Why this surfaced (evidence)

- _(contradictions)_ registry-base-platform-api-surface-count
- _(contradictions)_ openg2p-awe-chart-audit-manager-vs-approval-engine

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=application-config.portals-deployment area=application-config priority=12 tacit=true -->
