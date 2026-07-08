---
title: Platform Services Overview (GitBook README)
type: source
slug: source-gitbook-platform-services-readme
sources:
  - gitbook/platform-services/README.md
related:
  - concept-consent-management
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - platform-services
  - iam
  - consent-management
  - data-sharing
  - interoperability
  - monitoring
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8b7a5272b4e1cd432a3e59adde487194faeff37c3d0b5276c95d737443a1dfe4
source_urls:
  - 'https://docs.openg2p.org/latest/platform-services'
---
## Origin

GitBook page at `gitbook/platform-services/README.md` — the top-level overview of the OpenG2P Platform Services section.

## Summary

This source introduces the OpenG2P platform services layer as a set of shared, cross-cutting capabilities deployed once and consumed by all product modules (Registry, PBMS, SPAR, and others). It enumerates six service categories: Identity & Access Management (authentication, authorisation, and RBAC via Keycloak), Consent Management (consent capture, storage, and verification for data sharing), Data Sharing (controlled and auditable exchange of registrant data with external systems), Privacy & Security (encryption key management, security controls, and audit reports), Monitoring & Reporting (dashboards, system health, and logging infrastructure), and Interoperability (standards-based integration with national ID, payment, and other systems). The source is a high-level index page; each service is named but not detailed here.

## Key claims

- Platform services are shared infrastructure consumed by all OpenG2P product modules — Registry, PBMS, SPAR, and others.
- Identity & Access Management is implemented via Keycloak and covers authentication, authorisation, and RBAC.
- Consent Management handles consent capture, storage, and verification specifically in the context of data sharing.
- Data Sharing is described as controlled and auditable exchange of registrant data with external systems.
- Privacy & Security covers encryption key management, security controls, and audit reports.
- Monitoring & Reporting provides dashboards, system health, and logging infrastructure.
- Interoperability provides standards-based integration with national ID systems, payment systems, and other external systems.

## Terminology introduced

- **Platform services** — the shared, cross-cutting service layer that every OpenG2P product module builds on, deployed once per environment.
- **Consent Management** — a distinct platform service responsible for consent capture, storage, and verification for data sharing (not a product-level feature).
- **Data Sharing** — a named platform service for controlled, auditable exchange of registrant data with external systems, distinct from the Interoperability service.
- **Interoperability** — a platform service providing standards-based integration with national ID, payment, and other systems.

## Cross-references

- Registry (product module consuming platform services)
- PBMS (product module consuming platform services)
- SPAR (product module consuming platform services)
- Keycloak (external IAM system underpinning the Identity & Access Management service)

## Notes for synthesis

- This page is a navigation index only; it names six services but provides no architectural detail on any of them. Synthesis of entity or concept pages for each service should draw from the child pages under `gitbook/platform-services/`.
- The distinction between "Data Sharing" and "Interoperability" as two separate services is worth clarifying in a concept or entity page — both appear to involve external system integration, but at different layers (registrant-data exchange vs. protocol-level standards compliance).
- No versioning or deployment topology information is present; confidence on those dimensions is low until child pages are ingested.
