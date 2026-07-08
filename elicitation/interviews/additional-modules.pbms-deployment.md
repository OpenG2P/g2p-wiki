# Interview guide — `additional-modules.pbms-deployment`

> **Area:** Additional modules — PBMS, SPAR, G2P Bridge  ·  **Status:** partial  ·  **Priority:** 8  ·  **Tacit:** yes
> _Generated 2026-07-08 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is PBMS (Programme & Beneficiary Management System) deployed and wired to the Registry?**

_Why it matters:_ Turns a registry into actual programme enrolment + benefit calculation; thinly documented in the wiki.

_Varies by:_ program-type, scale

## What the wiki already knows (don't re-explain this)

- **[[concept-openg2p-modules]]** (confidence: medium) — OpenG2P is structured around four primary programme modules plus a shared services layer. The four modules are: **Registry** (who people are, what they own, what they need), **PBMS — Programme Beneficiary Management System** (benefit programme design, eligibility, enrolment and disbursement cycles), **SPAR — Social Payments Account Registry** (mapping beneficiary functional IDs to payment accounts), and **G2P Bridge** (executing payments through financial institutions). The delivery chain flows:
- **[[entity-pbms]]** (confidence: medium) — PBMS (Programme & Beneficiary Management System) is the consolidated monorepo that implements OpenG2P's core social-protection programme logic: defining benefit programmes, determining eligibility, enrolling beneficiaries, and disbursing payments. It brings together an Odoo layer (UI, admin, business models), a decoupled FastAPI layer (Beneficiary Portal API and Staff Portal API), a Celery-based background-task engine (for long-running eligibility and disbursement jobs), and a single Helm chart 
- **[[source-gitbook-pbms-design-enrolment-and-disbursement-cycles]]** (confidence: high) — A benefit program in OpenG2P operates through two distinct, parallel recurring cycles: enrolment cycles and disbursement cycles. These two cycles run simultaneously but at different periodicities — enrolment cycles typically occur less frequently (e.g., every six months) while disbursement cycles occur more frequently (e.g., monthly). Each disbursement cycle operates against the most recently approved enrolment list available at the time it runs, meaning multiple disbursement cycles will referen

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Walk through deploying PBMS alongside a Registry — what infra/config it adds and how it connects.**

_Answer:_ 

**Q2. What PBMS-specific failures or gotchas have you hit?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **program-type, scale**.

## Artifacts to attach (worth more than memory)

- [ ] a PBMS values.yaml / deployment config from a real site

## Why this surfaced (evidence)

- _(contradictions)_ pbms-staff-portal-api-endpoint-count

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=additional-modules.pbms-deployment area=additional-modules priority=8 tacit=true -->
