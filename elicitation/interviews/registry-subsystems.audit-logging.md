# Interview guide — `registry-subsystems.audit-logging`

> **Area:** Registry subsystems — deduplication, master data, VC, audit  ·  **Status:** partial  ·  **Priority:** 8  ·  **Tacit:** yes
> _Generated 2026-07-08 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is audit logging deployed and retained for the Registry (who-did-what trail)?**

_Why it matters:_ Government compliance requires a tamper-evident audit trail; OpenG2P ships an audit-manager service absent from the wiki.

_Varies by:_ security, scale

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]]** (confidence: high) — This document specifies a four-layer design for automatically capturing the authenticated user's identity (extracted from the JWT `subject` claim) and injecting it into every write operation in the OpenG2P Registry Gen2 system. The pattern extends the existing `AuthMiddleware` to store `user_id` in request state, exposes it via a FastAPI dependency (`get_current_user_id`), threads it through endpoint handlers, and persists it in `created_by`, `verified_by`, and `approved_by` audit fields on the 
- **[[source-gitbook-platform-platform-services-audit-manager-integration-with-registry-readme]]** (confidence: high) — Each OpenG2P registry Backend-For-Frontend (BFF) service installs its own `AuditMiddleware` that intercepts every API call and ships a CloudEvents 1.0 payload to Audit Manager via a fire-and-forget `asyncio.create_task`. There is deliberately no shared middleware library: keeping `openg2p-fastapi-common` decoupled from audit-only changes is an explicit design trade-off that accepts per-BFF drift risk. Two BFFs are currently integrated — Staff Portal API (Keycloak JWT auth) and Partner API (signa
- **[[source-gitbook-platform-platform-services-audit-manager-integration-with-registry-audit-middleware]]** (confidence: high) — `AuditMiddleware` is a FastAPI middleware registered in the Staff Portal API's `main.py` after `AuthMiddleware`. It emits one CloudEvents 1.0 envelope per API call to the Audit Manager service using fire-and-forget async tasks, meaning audit emission never blocks or breaks API responses. The middleware is disabled by default — both `audit_enabled=true` and a non-empty `audit_manager_url` must be set for any emission to occur. It selectively audits: authenticated calls always, rejected anonymous 

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. How do you deploy and configure audit logging, what events are captured, and what retention/compliance requirements have clients imposed?**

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
