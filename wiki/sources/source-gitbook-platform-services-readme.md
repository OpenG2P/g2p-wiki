---
title: Platform Services README
type: source
slug: source-gitbook-platform-services-readme
sources:
  - gitbook/platform-services/README.md
related: []
tags:
  - platform-services
  - iam
  - consent
  - data-sharing
  - monitoring
  - interoperability
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 8b7a5272b4e1cd432a3e59adde487194faeff37c3d0b5276c95d737443a1dfe4
source_urls:
  - 'https://docs.openg2p.org/latest/platform-services'
---
## Origin

GitBook page at `gitbook/platform-services/README.md` — the top-level index for the OpenG2P Platform Services section.

## Summary

Platform Services are shared, cross-cutting capabilities that every OpenG2P product module (Registry, PBMS, SPAR, and others) depends on. They are deployed once and consumed by all product modules rather than being embedded in any single module. The six named services span identity and access, consent, data sharing, privacy/security, monitoring, and interoperability.

## Key claims

- Platform Services are deployed once and shared across Registry, PBMS, SPAR, and other components.
- Identity & Access Management is delivered via Keycloak and covers authentication, authorization, and RBAC.
- Consent Management handles consent capture, storage, and verification specifically for data-sharing scenarios.
- Data Sharing provides controlled, auditable exchange of registrant data with external systems.
- Privacy & Security covers encryption key management, security controls, and audit reports.
- Monitoring & Reporting covers dashboards, system health, and logging infrastructure.
- Interoperability provides standards-based integration with national ID systems, payment systems, and others.

## Terminology introduced

- **Platform Services** — shared, cross-cutting capabilities deployed once and consumed by all OpenG2P product modules.
- **Consent Management** — service for capturing, storing, and verifying consent in the context of data sharing.
- **Data Sharing** — controlled, auditable exchange of registrant data with external systems (distinct from generic data transfer).

## Cross-references

- Registry
- PBMS (Programme & Beneficiary Management System)
- SPAR
- Keycloak (Identity & Access Management backend)

## Notes for synthesis

The README is a one-table index with no architectural depth. Each row maps a service name to a single-sentence purpose; deeper content lives in sub-pages. Synthesis passes for individual platform services should treat this page as a navigation anchor, not a source of substantive claims. The grouping of "Privacy & Security" as a distinct service (separate from IAM) is worth noting — it implies encryption key management and audit reporting are not bundled into the Keycloak layer.
