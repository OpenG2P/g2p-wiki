# Interview guide — `integrations.partner-ingest`

> **Area:** Integrations (partner ingest, DCI, notifications, ODK)  ·  **Status:** partial  ·  **Priority:** 21  ·  **Tacit:** yes
> _Generated 2026-07-21 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How are partner data feeds onboarded (signature patterns, data models, ingest pipeline)?**

_Why it matters:_ Primary inbound data path for many registries.

_Varies by:_ integration

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-registry-design-partner-apis]]** (confidence: high) — The Partner API is the boundary between external data providers or programme systems and an OpenG2P Registry deployment. It exposes exactly two functional endpoints: `POST /partner/ingest_data` (async pipeline entry) and `POST /dci/registry/sync/search` (synchronous DCI-envelope register lookup). The service is intentionally thin — controllers validate and adapt wire formats, then delegate to core services and runtime-loaded extension register models. Trust is signature-based rather than Keycloa
- **[[source-gitbook-products-registry-registry-features-ingestion-pipeline]]** (confidence: high) — The Registry Gen2 ingestion pipeline accepts data from two entry points: an external partner API (`POST /partner/ingest_data`) and an internal staff portal endpoint (`POST /input-mechanism-data/ingest-data`). Submitted payloads pass through classification, optional enrichment, and transformation stages before becoming intake form submissions (ADD) or change requests (UPDATE). Classification can be bypassed by supplying both `register_id` and `intake_form_id` upfront. A `correlation_id` ties all 
- **[[source-gitbook-products-registry-registry-design-ingestion-pipeline]]** (confidence: high) — The ingestion pipeline receives data from external partner systems, classifies and transforms payloads, and creates change requests or intake form submissions in the registry. Processing is fully asynchronous: the FastAPI ingest handler stores raw payloads immediately and returns a `correlation_id`; Celery Beat producers then poll DB status fields to dispatch classification, transformation, and ingestion workers in sequence. The pipeline supports multiple interoperability standards (DCI, nationa

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Walk through onboarding a real partner feed and the config you had to insert.**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **integration**.

## Artifacts to attach (worth more than memory)

- [ ] a real set of ingest signature/semantic/template rows

## Why this surfaced (evidence)

- _(research-queue)_ ---
- _(research-queue)_ tables-version-history
- _(contradictions)_ consent-manager-single-process-vs-per-audience-deployments
- _(contradictions)_ consent-manager-one-process-vs-per-audience-deployments
- _(contradictions)_ iam-authtransaction-redis-vs-postgres
- _(contradictions)_ g2p-bridge-partner-api-endpoint-and-group-count

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=integrations.partner-ingest area=integrations priority=21 tacit=true -->
