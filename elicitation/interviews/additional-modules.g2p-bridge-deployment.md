# Interview guide — `additional-modules.g2p-bridge-deployment`

> **Area:** Additional modules — PBMS, SPAR, G2P Bridge  ·  **Status:** partial  ·  **Priority:** 4  ·  **Tacit:** yes
> _Generated 2026-06-07 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is G2P Bridge deployed and connected to payment systems / banks / PSPs?**

_Why it matters:_ The actual money-movement layer — highest-stakes, least-documented integration.

_Varies by:_ country, payment-system

## What the wiki already knows (don't re-explain this)

- **[[concept-openg2p-modules]]** (confidence: medium) — OpenG2P is composed of four delivery-chain modules and two platform-level services that cut across them. The delivery-chain modules correspond to distinct stages of the G2P benefit lifecycle: **Registry** (who is eligible — enumeration, registration, and change management for beneficiary records), **PBMS** (programme enrolment and eligibility processing — benefit calculation and disbursement scheduling), **SPAR** (Social Protection Account Registry — self-reported financial account data for paym
- **[[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]]** (confidence: high) — GHSC performed an initial penetration test of the OpenG2P G2P Bridge API between February 24 and March 10, 2025, identifying 7 vulnerabilities (1 High-risk, 6 Medium-risk). OpenG2P remediated all findings, and GHSC conducted a re-test between May 19 and June 5, 2025 to verify those remediations. All 7 vulnerabilities were confirmed resolved. The re-test assigned the application an overall security rating of A+, the highest possible rating, indicating no major security flaws and strong adherence 
- **[[source-gitbook-summary]]** (confidence: high) — This file is the master table of contents for the OpenG2P GitBook documentation. It enumerates every documented page across four major products — Registry, PBMS, SPAR, and G2P Bridge — plus a Platform section covering shared architecture and services. The Registry section covers both the current generation platform (v4.x) and an archived Gen1 Social Registry. PBMS similarly carries both a current generation and a "Previous Generation" subtree with extensive Odoo module documentation. The documen

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Walk me through, step by step, what happens inside a G2P Bridge deployment when a disbursement instruction is sent to a PSP but no confirmation arrives — how do you detect the ambiguous state, at what timeout or retry count do you treat it as failed versus re-submittable, and how do you prevent a double-payment if the PSP later settles it?**

_Answer:_ 

**Q2. For each bank or PSP you have connected, what was the one thing about their integration that forced a non-standard change to the G2P Bridge deployment or configuration — a proprietary message envelope, a batch-size cap, a synchronous-only protocol, a required IP range — and was that handled by a config knob or required code changes?**

_Answer:_ 

**Q3. When a batch partially succeeds — some payments settle, some are rejected by the PSP — what is the exact reconciliation procedure: how do you identify the failed subset, how do you confirm the settled subset is final, and what mechanism prevents re-queueing an already-settled record?**

_Answer:_ 

**Q4. How are PSP credentials and any signing or encryption keys provisioned and stored in a G2P Bridge deployment, and what does credential rotation look like in practice — can you rotate without a disbursement window, and what has broken during a rotation that you didn't expect?**

_Answer:_ 

**Q5. At what transaction volume or concurrent-batch count have you first hit a G2P Bridge performance bottleneck, what was the observable symptom (queue depth, latency, error type), and what change — infra scaling, config tuning, or code change — resolved it?**

_Answer:_ 

**Q6. What network-layer requirements — VPN, dedicated circuit, IP allowlisting, mTLS certificates — has each PSP imposed on you, and how have those requirements constrained or dictated where G2P Bridge could be hosted (cloud, on-prem, hybrid, which region)?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **country, payment-system**.

## Artifacts to attach (worth more than memory)

- [ ] a G2P Bridge connector config + a reconciliation runbook (sanitised)

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=additional-modules.g2p-bridge-deployment area=additional-modules priority=4 tacit=true -->
