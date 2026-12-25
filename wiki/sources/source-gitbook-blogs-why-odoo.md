---
title: Why Odoo? — OpenG2P's Framework Choice
type: source
slug: source-gitbook-blogs-why-odoo
sources:
  - gitbook/blogs/why-odoo.md
related:
  - entity-g2p-bridge
  - entity-pbms
  - entity-spar
tags:
  - odoo
  - architecture
  - rationale
  - framework
  - licensing
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8ea5022d1355758ba3e6dae7804edcd4c3f14f1493978d6801fc2ec46b63e74c
source_urls:
  - https://docs.openg2p.org/resources/blogs/why-odoo
---
## Origin

GitBook blog post at `gitbook/blogs/why-odoo.md` explaining the rationale for OpenG2P's use of the Odoo framework.

## Summary

OpenG2P chose Odoo as its core framework because the platform originated as an extension of UNDP's Odoo-based system, and repeated evaluations confirmed Odoo's continued value for rapid application development, extensibility, and configurability. Odoo provides fully functional CRUD UIs from data model definitions, rich widget ecosystems, and configuration-driven customisation of workflows, forms, and access controls. For high-volume operations in PBMS (eligibility checks, entitlement computation), OpenG2P decouples Odoo from a FastAPI/Celery microservice layer to achieve scale. Specialised modules like G2P Bridge and SPAR are built on FastAPI rather than Odoo. Odoo's LGPL licence was a deliberate choice to ensure straightforward adoption by system integrators without GPL/AGPL complications.

## Key claims

- OpenG2P was originally developed as an extension of UNDP's system, which used Odoo extensively for program management.
- Multiple evaluations over the project's history consistently concluded in favour of retaining Odoo.
- Odoo's RAD tools allow teams to define data models and immediately gain full CRUD interfaces with minimal code.
- PBMS uses a FastAPI-based microservice with asynchronous Celery processing for high-volume operations (beneficiary list creation, eligibility checks, entitlement computation), decoupled from the Odoo core.
- G2P Bridge and SPAR are architected with FastAPI rather than Odoo.
- Implementation teams extend OpenG2P via Odoo's extension mechanism — base code is never modified directly.
- Odoo supports multi-language interfaces, regional formats, and country-specific rules natively (localization).
- OpenG2P achieved an A+ security score from independent evaluators (March 2025 audit referenced).
- OpenG2P Odoo libraries rely strictly on LGPL components; AGPL/GPL dependencies have been removed.

## Terminology introduced

- **RAD (Rapid Application Development)** — Odoo's tooling that generates functional CRUD UIs directly from data model definitions.
- **PBMS (Beneficiary Management System)** — OpenG2P module for configuring programs, managing disbursement cycles, and handling approval workflows; runs on Odoo for configuration/approvals, FastAPI/Celery for heavy data tasks.
- **G2P Bridge** — OpenG2P cash transfer module built on FastAPI, not Odoo.
- **SPAR** — OpenG2P specialised module built on FastAPI, not Odoo.

## Cross-references

- Registry module (core OpenG2P module built on Odoo)
- PBMS (Beneficiary Management System)
- G2P Bridge
- SPAR
- OpenG2P security audit (March 2025)

## Notes for synthesis

- This source is the canonical rationale for the Odoo architecture decision; entity pages for PBMS, Registry, and any Odoo-based modules should cite this as the authority for the "why Odoo" question in their `## Rationale` sections.
- The FastAPI/Celery split within PBMS is described here at a high level — the synthesis pass should verify whether a dedicated entity page captures that architectural boundary in more detail.
- The claim that G2P Bridge and SPAR use FastAPI (not Odoo) is load-bearing for understanding the heterogeneous architecture; the cross-repo synthesis pass should cross-check against those repos' own sources.
