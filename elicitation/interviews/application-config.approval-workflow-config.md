# Interview guide — `application-config.approval-workflow-config`

> **Area:** Application configuration (Helm / commons / values)  ·  **Status:** partial  ·  **Priority:** 8  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is the change-request approval workflow (AWE) configured at deploy time — approval levels, roles, and correction/grievance handling?**

_Why it matters:_ Every registry mutation flows through approvals; mis-config blocks operations. Spans AWE + Keycloak roles + per-register approval levels.

_Varies by:_ program-type

## What the wiki already knows (don't re-explain this)

- **[[concept-approval-workflow-engine]]** (confidence: high) — The Approval Workflow Engine (AWE) is a platform-level, caller-agnostic multi-stage approval service for OpenG2P modules. Any module that requires human approval of an artifact — a change request, a payment batch, a beneficiary record — submits the artifact ID and a context JSON snapshot to AWE; AWE resolves which approvers are required at each stage by querying Keycloak for role and group membership, creates tasks, tracks decisions (approve / reject / abstain), and fires signed webhook callback
- **[[source-gitbook-platform-platform-services-approval-workflow-engine-readme]]** (confidence: high) — AWE is a platform-level, caller-agnostic multi-stage approval service for OpenG2P modules. Callers (Registry, PBMS, and others) submit an artifact identifier plus a context snapshot; AWE resolves the approver chain from a versioned policy, tracks decisions stage by stage, and fires signed HMAC webhooks back to the caller when the outcome is known. It is explicitly not a BPMN engine — its single responsibility is gating a caller-owned artifact on configurable approver decisions. It is built on Fa
- **[[source-gitbook-products-registry-registry-features-multi-level-approval-workflow]]** (confidence: high) — The OpenG2P Registry integrates with a separate Approval Workflow Engine (AWE) to enforce configurable, multi-stage human approval over every change request and intake form submission before any data mutation is committed to the master registry. The Registry owns data and governance enforcement; AWE owns approval orchestration and policy evaluation. An 8-step control flow governs the lifecycle from submission through policy resolution, AWE request creation, stage-by-stage task assignment, approv

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. "Walk me through the exact sequence of config objects you create to wire up AWE for a brand-new register at deploy time — which object do you create first, what references what, and what symptom appears if you create them in the wrong order?**

_Answer:_ 

**Q2. "What Keycloak role name strings does AWE actually resolve against — are they a fixed naming convention like '<register-slug>_approver_l1', fully free-form, or pulled from a config table? And when a stage resolves to zero matching Keycloak members, does the change request stall silently or fail loudly?**

_Answer:_ 

**Q3. "How does the number of approval stages and the role structure differ across program types you've deployed — for example, an unconditional cash transfer register versus a multi-ministry targeted program — and is there a stage count above which you've seen performance or operator-experience problems?**

_Answer:_ 

**Q4. "When a grievance or urgent court-ordered correction needs to bypass or fast-track the normal approval chain, what is the actual operational procedure — separate AWE policy, a Keycloak role that can unilaterally close all stages, or something else?**

_Answer:_ 

**Q5. "What is your diagnostic sequence when a change request is stuck in 'pending approval' and the designated approver insists they already approved it — how do you distinguish between a misconfigured AWE stage, a silent webhook delivery failure, and a Keycloak role-membership problem?**

_Answer:_ 

**Q6. "On a fresh register deployment, before any approver Keycloak accounts exist, how do you bootstrap the first set of admin or seed records — is there a deploy-time override, or do you pre-create and assign Keycloak approver accounts before the Registry goes live?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **program-type**.

## Artifacts to attach (worth more than memory)

- [ ] an AWE policy + approval-level config from a real deployment

## Why this surfaced (evidence)

- _(contradictions)_ openg2p-awe-chart-audit-manager-vs-approval-engine

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=application-config.approval-workflow-config area=application-config priority=8 tacit=true -->
