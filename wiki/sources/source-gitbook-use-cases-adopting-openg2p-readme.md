---
title: Adopting OpenG2P — A Guide for Evaluators
type: source
slug: source-gitbook-use-cases-adopting-openg2p-readme
sources:
  - gitbook/use-cases/adopting-openg2p/README.md
related: []
tags:
  - evaluator
  - adoption
  - overview
  - modules
  - licensing
  - governance
  - dpg
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: f87462c94067b5be5acc05da0d76f366d762944fc267f093e6db36f693a1e933
source_urls:
  - https://docs.openg2p.org/resources/use-cases/adopting-openg2p
---
## Origin

GitBook page at `gitbook/use-cases/adopting-openg2p/README.md`, part of the OpenG2P documentation's use-cases section, targeting government decision-makers evaluating whether to adopt the platform.

## Summary

This guide addresses government departments or programme leads deciding whether to adopt OpenG2P. It explains that OpenG2P is self-hosted, open-source software — not a SaaS product — with four independently adoptable production-ready modules: Registry, PBMS, SPAR, and G2P Bridge. The platform fits any government programme that makes bulk cash or in-kind transfers in cycles or batches, and scales from thousands to millions of beneficiaries. OpenG2P is stewarded by the International Institute of Information Technology, Bangalore (IIITB), licensed under MPL-2.0 (core components) and LGPLv3 (Odoo-derived components such as PBMS), and is listed in the Digital Public Goods Alliance registry. It originated in 2018 during the Ebola crisis in Sierra Leone and has since been deployed in production in several countries across a range of social protection use cases.

## Key claims

- OpenG2P is open-source, self-hosted government software — no per-seat cost, no vendor lock-in; the government owns and runs it.
- Four production-ready modules: Registry (beneficiary/household records), PBMS (programmes, eligibility, enrolment, disbursement), SPAR (ID-to-financial-address mapping), G2P Bridge (payment dispatch to banks and payment providers).
- Modules are independently adoptable; governments do not need to replace their entire benefit-delivery chain in one phase.
- OpenG2P is not a foundational ID system (that role belongs to systems such as MOSIP); it can issue functional IDs (social benefit ID, farmer ID) but these are not cross-government unique identifiers.
- OpenG2P is not a payment system; it bridges to a country's existing payment rails — payment switches, gateways, and core banking remain outside scope.
- Fits any programme that makes bulk cash or in-kind transfers to people, including pensions and emergency disaster-response payments.
- Scalable from a few thousand to many millions of beneficiaries.
- Uses PostgreSQL with published schemas, making migration from legacy systems straightforward in principle; data cleaning and deduplication are the implementing department's responsibility.
- Interoperates through open standards: G2P Connect / DCI for ID-to-account mapping and payment interoperability; MOSIP integration where a national ID exists.
- Listed in the Digital Public Goods Alliance registry as a DPG.
- Stewarded by IIITB (a non-profit research university), not a commercial company.
- Started in 2018 as a response to the Ebola crisis in Sierra Leone (UNDP + Government of Sierra Leone); transferred to IIITB in 2022.
- Core components licensed MPL-2.0; Odoo-derived components (including PBMS) licensed LGPLv3.
- Because software is self-hosted, a government retains the code and running system regardless of what happens to any supporting organisation.
- Funded by Gates Foundation, Co-Develop, and NORAD.
- Has a governing body (openg2p.org).
- A sandbox can be running in a few hours; a pilot setup in a few days.
- OpenG2P provides L3 support, advisory, design, and architecture guidance through all project phases, plus ongoing bug fixes and upgrades.
- Includes a basic Grievance Redress Mechanism (GRM) module; most implementations prefer their own GRM front end and use OpenG2P's GRM API instead.

## Terminology introduced

- **Registry** — OpenG2P module holding beneficiary and household records (social registry, farmer registry, etc.)
- **PBMS** — Programme and Benefit Management System; defines programmes, eligibility rules, enrolment and disbursement cycles; Odoo-derived.
- **SPAR** — Social Protection Account Registry; maps a beneficiary ID to their financial address (bank account or wallet).
- **G2P Bridge** — module that dispatches approved payments to banks and payment providers.
- **Functional ID** — an identity issued for a specific programme context (social benefit ID, farmer ID), distinct from a foundational national ID.
- **G2P Connect / DCI** — open standards for ID-to-account mapping and payment interoperability that OpenG2P implements.
- **Digital Public Good (DPG)** — classification under the Digital Public Goods Alliance; OpenG2P holds this status.
- **L3 support** — third-level (product/platform-level) support provided by the OpenG2P team to government deployments.
- **MPL-2.0** — Mozilla Public License 2.0; applies to OpenG2P-originated components.
- **LGPLv3** — GNU Lesser General Public License v3; applies to Odoo-derived components including PBMS.

## Cross-references

- MOSIP (foundational ID system; explicitly out of scope for OpenG2P but integration-ready)
- G2P Bridge (module for payment dispatch; has its own documentation section)
- Digital Public Goods Alliance (registry where OpenG2P is listed)
- International Institute of Information Technology, Bangalore (IIITB) — steward organisation
- Gates Foundation, Co-Develop, NORAD — funders
- G2P Connect / DCI standard
- Grievance Redress Mechanism (GRM) module
- Use Cases section and Deployment section of the documentation

## Notes for synthesis

- The guide explicitly calls all four listed modules "production-ready" without qualification — this is a strong, citable claim for entity pages on Registry, PBMS, SPAR, and G2P Bridge.
- The MPL-2.0 / LGPLv3 dual-licence split is significant for any entity page on PBMS, which is Odoo-derived and carries different copyleft obligations than the rest of the platform.
- The "functional ID vs foundational ID" distinction is an important concept boundary — worth a dedicated concept page to avoid confusion in advisor responses.
- The claim that "data cleaning is yours" and "deduplication comes after loading" is a concrete scoping boundary relevant to any Registry migration playbook.
- The GRM note (most implementations use their own front end via API) is a useful pattern — it signals the GRM module is intentionally lightweight and API-first, not a full citizen-portal solution.
- The timeline claim (sandbox in hours, pilot in days) is an evaluator-facing claim and may not reflect operational complexity of a production deployment — synthesis passes on deployment topics should note this distinction.
