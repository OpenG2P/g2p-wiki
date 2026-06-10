# Interview guide — `identity-access.national-id-country-variants`

> **Area:** Identity & access (Keycloak + national ID)  ·  **Status:** partial  ·  **Priority:** 5  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How does national-ID integration differ across countries (Fayda, Aadhaar, PHILSYS, and others)?**

_Why it matters:_ Each country's ID system has its own API, auth model, and quirks — pure experiential knowledge.

_Varies by:_ country, id-system

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-platform-platform-services-audit-manager-integration-with-registry-verification]]** (confidence: high) — This page is an end-to-end smoke-test guide confirming that the Staff Portal API's AuditMiddleware is correctly wired to the Audit Manager service. It walks through three test scenarios — an authenticated call, a rejected anonymous call, and a whitelisted anonymous call — and provides exact SQL queries to verify that each produces (or does not produce) a row in the cluster's `audit_events` PostgreSQL table. The test validates the full chain: Keycloak authentication propagation, middleware orderi
- **[[source-gitbook-platform-services-readme]]** (confidence: high) — This source introduces the OpenG2P platform services layer as a set of shared, cross-cutting capabilities deployed once and consumed by all product modules (Registry, PBMS, SPAR, and others). It enumerates six service categories: Identity & Access Management (authentication, authorisation, and RBAC via Keycloak), Consent Management (consent capture, storage, and verification for data sharing), Data Sharing (controlled and auditable exchange of registrant data with external systems), Privacy & Se
- **[[playbook-registry-use-case-implementation]]** (confidence: high) — This page is the operating contract for the OpenG2P Advisor when it walks an implementer through deploying OpenG2P Registry. It is structured for machine consumption: every Discovery item, Activity, Gap-analysis check, and Output element has a deterministic shape, and the advisor relies on that shape. Human readers will find the format unusually rigid; that is intentional.

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. "When a country's ID system supports multiple auth factors (biometric, OTP, demographic), which factor does the registry actually use by default, at what point in the enrollment or deduplication flow is it invoked, and what happens when that factor is unavailable or times out?**

_Answer:_ 

**Q2. "Each national ID API has its own error taxonomy. For the systems you've worked with, which error codes or HTTP statuses are transient (safe to retry), which are permanent (stop the flow), and which are ambiguous in a way that burned you once?**

_Answer:_ 

**Q3. "How do you manage the cryptographic material the registry presents to the national ID system — private keys, partner certificates, or API tokens — and what's the rotation procedure when they expire or are revoked mid-deployment?**

_Answer:_ 

**Q4. "When the national ID system is offline or throttling requests, what does the registry fall back to, and how do you reconcile the records that were processed during the outage once connectivity is restored?**

_Answer:_ 

**Q5. "Where does the national ID token or verified-attribute payload get stored in the registry data model, and which fields are country-specific enough that you've had to add custom columns or metadata bags per deployment?**

_Answer:_ 

**Q6. "What's the minimum data the national ID system requires the registry to send before it will return a usable identity assertion, and which countries have required you to collect or transform data during intake that you wouldn't otherwise capture?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **country, id-system**.

## Artifacts to attach (worth more than memory)

- [ ] a per-country ID-integration comparison from real engagements

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=identity-access.national-id-country-variants area=identity-access priority=5 tacit=true -->
