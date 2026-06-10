# Interview guide — `registry-subsystems.audit-logging`

> **Area:** Registry subsystems — deduplication, master data, VC, audit  ·  **Status:** partial  ·  **Priority:** 8  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is audit logging deployed and retained for the Registry (who-did-what trail)?**

_Why it matters:_ Government compliance requires a tamper-evident audit trail; OpenG2P ships an audit-manager service absent from the wiki.

_Varies by:_ security, scale

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]]** (confidence: high) — This document specifies a four-layer design for automatically capturing the authenticated user's identity (extracted from the JWT `subject` claim) and injecting it into every write operation in the OpenG2P Registry Gen2 system. The pattern extends the existing `AuthMiddleware` to store `user_id` in request state, exposes it via a FastAPI dependency (`get_current_user_id`), threads it through endpoint handlers, and persists it in `created_by`, `verified_by`, and `approved_by` audit fields on the 
- **[[concept-audit-trail]]** (confidence: high) — Every OpenG2P registry backend service emits a CloudEvents 1.0 envelope to the centralised Audit Manager on every API call. The canonical event payload carries three required fields — `actor`, `action`, and `outcome` — forming a "who did what, and did it succeed" record. Emission is fire-and-forget: the `AuditMiddleware` in each Backend-for-Frontend service uses `asyncio.create_task` so audit I/O never delays an API response. The Audit Manager is itself async-buffered: it accepts events into a b
- **[[source-gitbook-platform-platform-services-audit-manager-integration-with-registry-readme]]** (confidence: high) — Each OpenG2P registry Backend-For-Frontend (BFF) service installs its own `AuditMiddleware` that intercepts every API call and ships a CloudEvents 1.0 payload to Audit Manager via a fire-and-forget `asyncio.create_task`. There is deliberately no shared middleware library: keeping `openg2p-fastapi-common` decoupled from audit-only changes is an explicit design trade-off that accepts per-BFF drift risk. Two BFFs are currently integrated — Staff Portal API (Keycloak JWT auth) and Partner API (signa

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. When the Audit Manager is unavailable or its internal buffer fills, what happens to in-flight audit events — are they silently dropped, spilled to disk, or does the BFF fail-closed — and what operational signal tells you events are being lost?**

_Answer:_ 

**Q2. The Partner API uses signature-based auth rather than a Keycloak JWT. How is the `actor` field resolved and recorded for partner-submitted events, and how confident are you that it is as tamper-evident as the Keycloak-sourced identity on staff requests?**

_Answer:_ 

**Q3. What storage backend does the Audit Manager write to, how long do government clients require records to be kept, and have any sites mandated a specific retention format — WORM storage, signed exports, or immutable object storage with a legal-hold policy?**

_Answer:_ 

**Q4. What makes the stored log tamper-evident in practice — hash chaining, append-only storage, external signing, or something else — and has any site had that property verified by a third-party audit or government security assessment?**

_Answer:_ 

**Q5. Which flows bypass AuditMiddleware entirely — bulk partner ingest jobs, DB migrations run during upgrades, admin CLI commands, or scheduled background tasks — and how is the audit gap for those flows handled?**

_Answer:_ 

**Q6. At what event-per-second volume have you seen the async buffer or Audit Manager start dropping or delaying events in production, and what Helm or env-var knobs (buffer size, flush interval, replica count) do you tune first when a site scales up?**

_Answer:_ 

**Q7. How do compliance auditors or incident responders actually query the trail — built-in search UI, direct DB access, a structured export job — and what access controls determine who is allowed to read audit records versus who can only write them?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **security, scale**.

## Artifacts to attach (worth more than memory)

- [ ] an audit-logging config + retention policy from a real engagement

## Why this surfaced (evidence)

- _(contradictions)_ openg2p-awe-chart-audit-manager-vs-approval-engine

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=registry-subsystems.audit-logging area=registry-subsystems priority=8 tacit=true -->
