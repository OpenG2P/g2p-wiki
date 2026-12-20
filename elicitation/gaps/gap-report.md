# Gap triage report

**48 gaps** — 🟥 25 source-fix · 🟧 14 synthesis-fix · 🟦 5 lesson · ⬜ 0 not-a-gap · ❓ 4 untriaged

## Proposed Documentation stories (source-fix)

Cluster below into stories under the **Documentation** epic — one story per area. Review before filing; nothing is filed automatically.

### [Documentation] eval-adoption: document 6 operator topic(s)

- Roughly how long does it take to go from a decision to adopt OpenG2P to actually paying out benefits to real beneficiaries?  → _wiki/playbooks or wiki/concepts/concept-implementation-timeline.md: typical phases and duration from decision to live disbursements_
- If something goes wrong in a live payment run — say disbursements fail — is there an official helpdesk or support team we can call, or are we entirely responsible for fixing it ourselves?  → _wiki/concepts/concept-support-and-community.md: document support tiers, channels, and escalation paths for live deployments_
- If our country builds an entire cash transfer programme on OpenG2P and the organisation behind it shuts down, can we keep running the system on our own?  → _GitBook adopter/evaluator guide: DPG ownership guarantees, self-hosting independence, and organisational-exit continuity process_
- Are we allowed to have our own IT team modify OpenG2P to fit our local rules and processes, or are there restrictions on what we can change?  → _GitBook legal/licensing section or wiki concept page on OpenG2P licensing and permitted modifications_
- Who is behind OpenG2P — is it a single company, a UN agency, a donor-funded project — and how confident can we be it will still be maintained five or ten years from now?  → _wiki/concepts: OpenG2P organizational governance, funding model, and long-term sustainability — covering stewardship body (IIITB), donor/partner relationships (e.g. World Bank), DPG obligations, and roadmap commitment signals_
- Are other governments already using OpenG2P in production, and is there a way for our team to speak with them directly about their experience?  → _wiki/concepts or wiki/entities: documented production deployments and reference implementations — named country/agency deployments, maturity indicators, and community engagement channels for peer references_

### [Documentation] eval-fit: document 6 operator topic(s)

- Our current system is essentially a set of spreadsheets and a legacy database managed by one vendor. What does moving to OpenG2P look like in practice — how do we bring our existing beneficiary records across?  → _GitBook operator guide: legacy data migration and beneficiary record import (tooling, required fields, validation steps)_
- We can't afford to switch off our existing payment system overnight because payments have to keep going. Can OpenG2P be introduced gradually alongside the old system, or does it require a full cutover?  → _GitBook operator guide: phased rollout and parallel-operation strategy alongside legacy payment systems_
- Our ministry manages a contributory pension scheme for civil servants. Is OpenG2P built for that kind of programme, or is it mainly for welfare and poverty-targeted transfers?  → _GitBook evaluator guide: programme fit — target programme types and out-of-scope use cases (contributory schemes)_
- After last year's floods we struggled to get emergency payments to affected families within days. Does OpenG2P support rapid-onset disaster response, or is it designed for ongoing regular programmes?  → _GitBook use-case guide: rapid-onset emergency and disaster payment flows_
- How do we actually assess whether OpenG2P fits our programme before we commit? Is there a checklist or evaluation process we should go through?  → _GitBook evaluator guide: programme fit assessment checklist and engagement process_
- We're a small island country with around 40,000 beneficiaries and limited government IT capacity. What questions should we be asking to decide if OpenG2P is right for our scale and context?  → _GitBook deployment guide: minimum deployment requirements, TCO, and small-scale sizing_

### [Documentation] eval-overview: document 4 operator topic(s)

- I've heard mentions of a social registry, a payments module, and something called SPAR — how do these pieces fit together, and do we have to take all of them or can we pick what we need?  → _GitBook operator guide: module integration and selective adoption (wiki/concepts/concept-openg2p-modules)_
- How much faster or cheaper does OpenG2P make it to launch a programme compared to the traditional approach of tendering for a bespoke system?  → _GitBook evaluator/adopter guide: programme launch cost and time comparison vs bespoke procurement (e.g., raw/gitbook/use-cases/adopting-openg2p or a new wiki/concepts/concept-openg2p-value-proposition.md)_
- Which parts of OpenG2P are fully built and in use by other governments today, and which are still being developed?  → _GitBook overview or wiki/concepts: OpenG2P production deployments and component maturity_
- What exactly is OpenG2P — is it a software product our department would install and own, a service someone else runs for us, or something in between?  → _wiki/concepts/concept-openg2p-platform.md: add deployment-model section covering self-hosted, government-managed, and any hosted/SaaS-style options_

### [Documentation] registry-ops: document 3 operator topic(s)

- How do I look up a specific beneficiary in the registry? I have their national ID number.  → _GitBook operator guide: registry — search and view a beneficiary record by national ID_
- A beneficiary's phone number on file is wrong — how do I update it in the registry?  → _GitBook operator guide: registry staff portal — editing beneficiary records_
- A beneficiary came to the counter saying their record is wrong, but I can't find them by name — what other ways can I search for them?  → _GitBook operator guide: registry search — alternate identifiers_

### [Documentation] eval-scope: document 2 operator topic(s)

- What are the things OpenG2P deliberately does not do — what would we still need to build or buy elsewhere?  → _wiki/comparisons/comparison-openg2p-scope.md: document deliberate out-of-scope areas (IdP, biometrics, core banking, case management, etc.)_
- Our country does not yet have a national ID system — does that prevent us from using OpenG2P, and how have other countries handled that gap?  → _GitBook operator guide: country deployment examples / handling missing national-ID scenarios_

### [Documentation] eval-standards: document 2 operator topic(s)

- Is OpenG2P officially recognised as a Digital Public Good? Our donors keep asking us to show we are using DPG-certified tools.  → _wiki/concepts/concept-openg2p-platform.md: add DPG/DPI recognition status section citing DPGA registry_
- If we adopt OpenG2P, can we tell our parliament and oversight bodies that it meets international open-standards requirements for government software?  → _wiki/concepts: concept-standards-compliance (covering DPGA criteria, GovStack alignment, license, security certifications)_

### [Documentation] eval-maturity: document 2 operator topic(s)

- Which countries or governments are already using OpenG2P to pay real beneficiaries today?  → _wiki/comparisons/comparison-production-deployments.md: country-level production adoption landscape_
- We've heard the grievance handling module is newer — is it ready to use, or should we plan to manage complaints through our own system for now?  → _GitBook product docs: grievance handling module — functional status, readiness, and roadmap timeline_

## Synthesis fixes (no ticket — prompt tweak + regenerate)

- **source-gitbook-readme** — We run several social protection programmes across different ministries. What problem is OpenG2P actually designed to solve for governments in our position?  (The source page was opened (rank 0) but synthesis extracted a feature list instead of the upstream problem framing (siloed per-ministry systems → duplication, exclusion, inefficiency); the page should be regenerated with an explicit problem-first lens.)
- **source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery** — How many people does the largest OpenG2P deployment currently serve, and what kind of programme is it?  
- **source-gitbook-products-registry-registry-design-record-level-permissions** — My colleague can only see beneficiaries from her own program — is there a way for her to look up a record from a different program, or does that need a different access level?  (The record-level-permissions page (score 0.02613) was ranked but never opened; the model produced generic RBAC theory from two lesser pages instead of the concrete cross-program access mechanism that page likely carries.)
- **source-gitbook-products-registry-registry-features-change-management-and-approval-workflow** — I corrected a beneficiary's address but the change still shows as pending — does someone need to approve it before it takes effect?  (The model opened only generic wiki pages (concept-approval-workflow, entity-awe, AWE platform spec) while the three highest-scoring registry-specific pages — change-management-and-approval-workflow (0.03202), multi-level-approval-workflow (0.03012), and registry-design-awe-integration (0.03002) — were all ranked but never fetched, yielding generic AWE theory instead of registry-specific approver identity and UI steps.)
- **entity-pbms** — We need to temporarily suspend a beneficiary who is under investigation without removing them from the program — how do I change their status?  
- **source-gitbook-products-registry-national-social-registry-deployment-readme** — We're building a brand new social registry — nothing exists yet. Is OpenG2P well suited for a greenfield setup, and how quickly can a new programme get up and running?  
- **concept-openg2p-platform** — Is OpenG2P a complete, ready-to-use solution, or is it more of a foundation that still requires a lot of additional building before we can go live?  (Relevant pages (concept-openg2p-platform, entity-openg2p-deployment, source-gitbook-platform-architecture-platform-architecture) ranked but were not opened; the advisor fell back to the opened releases page and inferred modularity from versioning history instead of using platform-purpose content that already exists.)
- **source-gitbook-pbms-design-rule-definitions** — Our eligibility rules are tied to our national poverty score and regional quotas — how would we know upfront if OpenG2P can handle those specific criteria without a lot of custom work?  (The directly relevant page (PBMS rule definitions) was opened and PMT-score and registry-connector pages ranked, but the synthesis produced only generic hedging; the concrete configuration options and PMT-score integration specifics that would answer the question are in those sources and were not used.)
- **entity-pbms** — We also run a case management system for our social workers — is that the kind of thing OpenG2P replaces, or is it out of scope for the platform?  (entity-pbms ranked but was not opened; that page likely carries the module-level detail needed to draw a concrete boundary between OpenG2P's case-tracking features and a full case management system.)
- **concept-openg2p-platform** — When people say OpenG2P is built on Digital Public Infrastructure, what does that actually mean for a country like ours — in practical terms, not technical ones?  (concept-openg2p-platform ranked but was not opened; that page frames the DPI/DPG positioning and should be regenerated to include a practical-implications section aimed at government decision-makers rather than technologists.)
- **source-gitbook-platform-roadmap** — Who decides what gets built next in OpenG2P, and does our government have any influence over the product roadmap once we adopt it?  
- **source-gitbook-platform-roadmap** — Which parts of OpenG2P would you consider battle-tested and which are still maturing — we need to know where we'd be taking on risk?  (The platform roadmap, security audit 2025, and registry observability pages all ranked but were not opened; opening them would have surfaced maturity and adoption-track-record signal beyond the single security-audit PDF that was used.)
- **source-gitbook-operations-deployment-prerequisites-procurement** — Beyond the software, what are the main costs we should budget for — servers, implementation partners, training, ongoing maintenance?  
- **source-gitbook-products-registry-registry-developer-zone-non-functional-requirements** — If we start with a pilot covering 50,000 people and want to grow to five million beneficiaries, does the cost and complexity grow proportionally or does it jump significantly?  (The NFR page and the cloud-native scaling page both ranked but were not opened; they likely contain benchmark data that would have substantiated the complexity-at-scale claim rather than leaving the answer as a qualitative architecture pitch.)

## Lessons to capture (tacit knowledge)

- What are the most common reasons a government decides OpenG2P is not the right fit for them? I want to understand the gaps before we invest time in evaluation.  → _lesson-openg2p-fit-rejection-reasons_
- Can we speak with another government that has gone live on OpenG2P to hear directly about their experience?  → _lesson-evaluator-peer-government-referral-requests_
- Has OpenG2P been used for a social cash transfer programme before, and what were the biggest challenges those governments ran into?  → _lesson/production-deployment-real-world-challenges_
- The payments piece is our priority — is the G2P Bridge stable and proven enough to handle our transaction volumes without issues?  → _lesson/g2p-bridge-production-reliability-track-record_
- What kind of team would we need in-house — how many people and what skills — to implement and then operate OpenG2P at national scale?  → _lesson-national-scale-implementation-team-sizing_

## Untriaged

- which infrastructure is used for production deployments?  tell me in brief
- For an integrated SPIS requirements fit/gap: does OpenG2P provide case management (case files, caseload, reviews/recertification, conditionalities, graduation plans), spot-check/inspection workflows, a grievance and appeals register with SLAs and escalation, needs assessment and referrals to external institutions, waiting lists and budget envelopes, and strategic planning/budget projection?
- Producing a client-facing fit/gap report, the reader needs clickable links to public OpenG2P docs for each cited finding. Citations came out as internal wiki slugs ([[slug]]) that no reader can open.
- which infrastructure is used for production deployments?  tell me in brief

