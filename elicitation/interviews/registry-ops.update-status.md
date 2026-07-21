# Interview guide — `registry-ops.update-status`

> **Area:** Beneficiary registry operations (records, corrections, deduplication)  ·  **Status:** partial  ·  **Priority:** 20  ·  **Tacit:** no
> _Generated 2026-07-21 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How does an operator change a beneficiary's status (e.g. active, suspended, deceased, exited)?**

_Why it matters:_ Status drives eligibility and payment; wrong status pays the wrong people.

_Varies by:_ program-type

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-consent-management-api-consent-lifecycle-api]]** (confidence: high) — This source documents the Consent Lifecycle API — the origination flow through which OpenG2P collects consent directly from subjects. It covers five lifecycle endpoints under base path `/consent/v1`: creating a pending consent request, binding an OIDC authentication context, approving (granting scopes), denying, and revoking consent. Authentication uses origination client credentials for most steps, with the subject's OIDC ID token required for the authenticate and approve steps. Expiry is handl
- **[[source-gitbook-consent-management-design-consent-lifecycle]]** (confidence: high) — This source describes the "secondary" consent origination flow — the path where OpenG2P itself collects consent directly from a subject rather than receiving a pre-signed object from a partner. The flow proceeds through four steps: a consent request is created naming the subject, partner, scopes, and purpose; the subject authenticates with a configured OIDC provider and the ID token is validated and hashed into an AuthContext; the subject approves (or denies) the requested scopes; and on approva
- **[[source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications]]** (confidence: high) — This document is the canonical functional specification for the Approval Workflow Engine (AWE), a shared platform service that manages multi-stage, rule-based approval workflows for OpenG2P modules such as Registry and PBMS. It defines the policy model (versioned blueprints of stages and approver rules), four stage completion modes, five approver rule types (including dynamic JSONLogic expression and HTTP resolver variants), a frozen context snapshot mechanism, skip rules, parallel stage groups,

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. What status transitions are operators allowed to make, and what downstream effects surprise them?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **program-type**.

## Artifacts to attach (worth more than memory)

- [ ] the status/lifecycle diagram operators are trained on

## Why this surfaced (evidence)

- _(research-queue)_ ---
- _(research-queue)_ tables-version-history
- _(contradictions)_ g2p-bridge-partner-api-endpoint-and-group-count

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=registry-ops.update-status area=registry-ops priority=20 tacit=false -->
