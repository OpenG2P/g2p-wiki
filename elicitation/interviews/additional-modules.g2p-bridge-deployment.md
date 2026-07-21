# Interview guide — `additional-modules.g2p-bridge-deployment`

> **Area:** Additional modules — PBMS, SPAR, G2P Bridge  ·  **Status:** partial  ·  **Priority:** 20  ·  **Tacit:** yes
> _Generated 2026-07-21 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is G2P Bridge deployed and connected to payment systems / banks / PSPs?**

_Why it matters:_ The actual money-movement layer — highest-stakes, least-documented integration.

_Varies by:_ country, payment-system

## What the wiki already knows (don't re-explain this)

- **[[concept-openg2p-modules]]** (confidence: medium) — OpenG2P is composed of four primary product modules — Registry, PBMS, SPAR, and G2P Bridge — plus a layer of shared platform services that all modules depend on. The modules form a sequential delivery chain: the Registry identifies and enrolls beneficiaries; PBMS determines eligibility and authorises payments; SPAR maps beneficiary IDs to financial accounts; G2P Bridge executes and reconciles the actual payments through financial institutions. Each module is independently deployable and can inte
- **[[source-gitbook-products-g2p-bridge-tech-guides-address-resolver-account-mapper-resolution]]** (confidence: high) — This document describes the specific implementation of G2P Bridge's address resolver that connects to OpenG2P SPAR (an ID-Account Mapper) to retrieve beneficiary financial addresses. Under the DPI paradigm, financial address information is decoupled from Program Management (MIS) systems into a purpose-built account mapper, so beneficiaries register their financial address in one place rather than in every social protection program. G2P Bridge receives only Beneficiary IDs from upstream MIS disbu
- **[[source-gitbook-g2p-bridge-deployment-deployment-of-example-bank]]** (confidence: high) — The Example Bank is a reference simulator of a Sponsor Bank bundled directly into the `openg2p-bridge` Helm chart; it exists solely for demonstrations and testing of the digital cash transfer flow without requiring a real bank. It is enabled or disabled via a single Helm toggle (`exampleBank.enabled`, default `true`) and must be disabled for production. In pure digital cash mode (`g2pBridgeInKindEnabled: false`), the Bridge requires neither PBMS nor the Registry — sponsor bank configuration come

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

- _(contradictions)_ g2p-bridge-helm-chart-registry-github-pages-vs-gitlab
- _(contradictions)_ g2p-bridge-helm-chart-github-pages-vs-gitlab
- _(contradictions)_ g2p-bridge-partner-api-endpoint-and-group-count
- _(contradictions)_ pbms-staff-portal-api-endpoint-count

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=additional-modules.g2p-bridge-deployment area=additional-modules priority=20 tacit=true -->
