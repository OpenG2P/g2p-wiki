# Interview guide — `application-config.approval-workflow-config`

> **Area:** Application configuration (Helm / commons / values)  ·  **Status:** partial  ·  **Priority:** 28  ·  **Tacit:** yes
> _Generated 2026-07-21 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is the change-request approval workflow (AWE) configured at deploy time — approval levels, roles, and correction/grievance handling?**

_Why it matters:_ Every registry mutation flows through approvals; mis-config blocks operations. Spans AWE + Keycloak roles + per-register approval levels.

_Varies by:_ program-type

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-platform-platform-services-approval-workflow-engine-readme]]** (confidence: high) — The Approval Workflow Engine (AWE) is a shared platform service that governs configurable multi-stage approvals for OpenG2P modules such as Registry (change requests) and PBMS (disbursements). It is explicitly scoped to one task: resolving a chain of approvers, gating a caller-owned artifact on their decisions, and signalling the caller via signed webhook when the outcome is known. AWE is caller-agnostic — callers pass an artifact identifier and context; AWE never knows the artifact's shape. Pol
- **[[source-gitbook-products-registry-registry-features-multi-level-approval-workflow]]** (confidence: high) — The OpenG2P Registry integrates with a separate Approval Workflow Engine (AWE) to enforce configurable, multi-stage human approval over every change request and intake form submission before any data mutation is committed to the master registry. The Registry owns data and governance enforcement; AWE owns approval orchestration and policy evaluation. An 8-step control flow governs the lifecycle from submission through policy resolution, AWE request creation, stage-by-stage task assignment, approv
- **[[source-gitbook-consent-management-design-approval-workflow-integration]]** (confidence: high) — The Consent Manager (CM) integrates the shared Approval Workflow Engine (AWE) to gate data-share policy changes behind configurable, multi-stage human approval. When an admin widens a partner's policy (granting more scopes, purposes, subject-id types, signing algorithms, or longer validity), CM creates a new `PartnerPolicy` version in `pending` status and submits a request to AWE using a service token; the prior active version remains in force during the review. Approvers act entirely within CM'

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. How do you configure approval levels / approver roles for a real registry, and how are corrections and grievance-driven changes handled operationally?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **program-type**.

## Artifacts to attach (worth more than memory)

- [ ] an AWE policy + approval-level config from a real deployment

## Why this surfaced (evidence)

- _(contradictions)_ awe-deployment-per-module-vs-shared-environment
- _(contradictions)_ awe-one-per-module-vs-shared-per-environment
- _(contradictions)_ registry-celery-broker-redis-vs-rabbitmq
- _(contradictions)_ awe-shared-vs-per-module-deployment
- _(contradictions)_ awe-approver-rule-type-count
- _(contradictions)_ openg2p-awe-chart-audit-manager-vs-approval-engine

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=application-config.approval-workflow-config area=application-config priority=28 tacit=true -->
