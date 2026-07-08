# Interview guide — `additional-modules.g2p-bridge-deployment`

> **Area:** Additional modules — PBMS, SPAR, G2P Bridge  ·  **Status:** partial  ·  **Priority:** 12  ·  **Tacit:** yes
> _Generated 2026-07-08 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is G2P Bridge deployed and connected to payment systems / banks / PSPs?**

_Why it matters:_ The actual money-movement layer — highest-stakes, least-documented integration.

_Varies by:_ country, payment-system

## What the wiki already knows (don't re-explain this)

- **[[concept-openg2p-modules]]** (confidence: medium) — OpenG2P is structured around four primary programme modules plus a shared services layer. The four modules are: **Registry** (who people are, what they own, what they need), **PBMS — Programme Beneficiary Management System** (benefit programme design, eligibility, enrolment and disbursement cycles), **SPAR — Social Payments Account Registry** (mapping beneficiary functional IDs to payment accounts), and **G2P Bridge** (executing payments through financial institutions). The delivery chain flows:
- **[[source-gitbook-products-g2p-bridge-tech-guides-address-resolver-account-mapper-resolution]]** (confidence: high) — This document describes the specific implementation of G2P Bridge's address resolver that connects to OpenG2P SPAR (an ID-Account Mapper) to retrieve beneficiary financial addresses. Under the DPI paradigm, financial address information is decoupled from Program Management (MIS) systems into a purpose-built account mapper, so beneficiaries register their financial address in one place rather than in every social protection program. G2P Bridge receives only Beneficiary IDs from upstream MIS disbu
- **[[source-sites-disbursement]]** (confidence: high) — The page describes OpenG2P's disbursement layer as two distinct modules. SPAR (Social Payments Account Registry) manages the mapping between a beneficiary's unique ID and their Financial Address (FA) — bank account, mobile wallet, etc. — and extends a traditional ID–Account Mapper by adding a self-service portal and agent-assisted update capability. G2P Bridge is a standalone Digital Public Infrastructure component that sits between government social protection systems and downstream Disbursemen

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. For each payment system / bank you've integrated via G2P Bridge, what was different and what broke?**

_Answer:_ 

**Q2. What reconciliation / failure-handling does a real disbursement flow need?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **country, payment-system**.

## Artifacts to attach (worth more than memory)

- [ ] a G2P Bridge connector config + a reconciliation runbook (sanitised)

## Why this surfaced (evidence)

- _(contradictions)_ g2p-bridge-partner-api-endpoint-and-group-count
- _(contradictions)_ pbms-staff-portal-api-endpoint-count

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=additional-modules.g2p-bridge-deployment area=additional-modules priority=12 tacit=true -->
