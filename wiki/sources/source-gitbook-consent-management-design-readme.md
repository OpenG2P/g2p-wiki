---
title: Consent Manager Design — Overview
type: source
slug: source-gitbook-consent-management-design-readme
sources:
  - gitbook/consent-management/design/README.md
related:
  - entity-awe
  - entity-openg2p-deployment
  - entity-partner-management
tags:
  - consent-management
  - design
  - architecture
  - api
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 605f0e46aa61f8d02925ecb8ba22ae4f77b6cbeac356c38ad201e3955239b8ef
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/design'
---
## Origin

GitBook page at `gitbook/consent-management/design/README.md` — the top-level design index for the OpenG2P Consent Manager.

## Summary

This page is a navigational index for the Consent Manager (CM) design section, providing a structured table of contents across eight sub-pages covering architecture, data model, verification and enforcement, partner onboarding and policy, Partner Management integration, Approval Workflow integration, consent lifecycle, security and trust, and standards alignment. The CM is API-first, organised around the OpenG2P platform's 4-API audience pattern (staff / beneficiary / agent / partner), currently shipping staff and partner APIs with a beneficiary API scaffolded for later. Partner identity and signing keys are owned by Partner Management (PM); CM fetches keys from PM and holds only a policy binding. Data-share policy changes are gated through a shared Approval Workflow Engine (AWE).

## Key claims

- CM is API-first — the HTTP contract is documented before any UI.
- CM follows the OpenG2P 4-API audience pattern: staff, beneficiary, agent, partner — today only staff and partner APIs ship; beneficiary is scaffolded; no agent API exists.
- CM deploys as one Helm chart and one image, with one Deployment per audience.
- Partner identity and signing keys are owned by Partner Management (PM); CM fetches partner verifying keys from PM and holds only a policy binding.
- Data-share policy changes (widening) are approved through the shared Approval Workflow Engine (AWE).
- Two primary flows: (1) verify-and-enforce — a partner embeds a signed consent object, CM validates it and returns the effective fields; (2) consent lifecycle origination — request → authenticate → approve → artefact → receipt, plus revocation and expiry.
- The full HTTP contract lives under the API Reference section.

## Terminology introduced

- **Consent Manager (CM)** — the OpenG2P service that handles consent verification, enforcement, and lifecycle.
- **4-API audience pattern** — OpenG2P platform convention of splitting APIs by audience: staff, beneficiary, agent, partner.
- **PDP/PEP model** — Policy Decision Point / Policy Enforcement Point model referenced in the architecture sub-page.
- **Partner Management (PM)** — the OpenG2P service that owns partner identity and signing keys; CM fetches keys from here.
- **Approval Workflow Engine (AWE)** — shared OpenG2P service that gates data-share policy changes through an approval process.
- **Partner policy binding** — the record CM holds that links a partner to its approved data-share policy; CM does not hold the partner's keys, only this binding.
- **Consent artefact** — a durable record produced after a consent is approved (referenced in the lifecycle flow).
- **Consent receipt** — issued after the artefact is created; part of the origination flow.

## Cross-references

- Partner Management — referenced as the authority for partner identity and verifying keys.
- Approval Workflow Engine (AWE) — referenced as the gating mechanism for data-share policy widening.
- Consent Manager API Reference — the sub-section containing the full HTTP contract.
- Consent Manager architecture sub-page — covers components, PDP/PEP model, API-audience split, sequence diagrams, information flow.
- Consent Manager data model sub-page — covers canonical entities and JSON-LD documents (consent object, auth context, artefact, receipt), partner policy binding, and policy records.
- Consent Manager verification and enforcement sub-page — covers the primary partner-embeds-signed-consent-object flow.
- Consent Manager partner onboarding and policy sub-page — covers policy binding management and versioned data-share policy evaluation.
- Consent Manager consent lifecycle sub-page — covers origination, revocation, and expiry.
- Consent Manager security and trust sub-page — covers signing, key management, ID-token validation, replay protection, and threat model.
- Consent Manager standards and best practices sub-page — covers alignment with Kantara/ISO 27560, GDPR, DEPA/AA, DCI/OIDC.

## Notes for synthesis

- This is an index page; all substantive design content lives in the eight linked sub-pages. Entity synthesis should prioritise those sub-pages for detail; this page contributes only the structural overview and cross-cutting facts about deployment shape (one chart, one image, one Deployment per audience) and dependency topology (PM owns keys, AWE gates policy changes).
- The scaffolded beneficiary API is a deliberate gap — worth flagging in the entity page as a known future surface not yet shipped.
- The statement that CM holds "only a policy binding" (not partner keys) is a non-obvious architectural boundary worth surfacing in the entity page's Rationale section.
