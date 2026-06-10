---
title: Audit-ability & Trace-ability — Registry Feature
type: source
slug: >-
  source-gitbook-products-registry-registry-features-audit-ability-and-trace-ability
sources:
  - >-
    gitbook/products/registry/registry/features/audit-ability-and-trace-ability.md
related: []
tags:
  - registry
  - audit
  - traceability
  - change-request
  - evidence
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 39a310e6ee2fe48b236f9502ef67c0740402c94da357e1ad78fdf197fe5420ef
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/audit-ability-and-trace-ability
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/audit-ability-and-trace-ability.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry provides end-to-end traceability across the full data lifecycle. Every change request captures who initiated it, who verified the supporting evidence, and who approved it, with immutable logs at each workflow step including timestamps and optional digital signatures. The design explicitly targets systems that carry legal or regulatory accountability obligations — land registries, civil registers, and entitlement systems. Evidence handling is integrated: documentary evidence (certifications, photographs, affidavits, structured payloads) is attached to change requests, and verifiers and approvers must explicitly acknowledge it before a request can proceed, making the evidence review itself part of the auditable record.

## Key claims

- Every change request records three actors: initiator, evidence verifier, and approver.
- The registry maintains immutable logs for each workflow step, including timestamps and digital signatures where applicable.
- The audit trail is designed to satisfy legal and regulatory accountability requirements.
- Documentary evidence (certifications, photographs, affidavits, or structured data) can be attached to a change request.
- Verifiers and approvers must explicitly review or acknowledge attached evidence before a change request proceeds.
- Evidence review is itself part of the traceability record and can be audited later to confirm due process.

## Terminology introduced

- **Base Registry** — the foundational registry component in OpenG2P that provides core data management and workflow capabilities.
- **Change request** — the unit of work representing a proposed modification to registry data, carrying actor, evidence, and approval information.
- **Evidence review** — the explicit acknowledgement step that verifiers and approvers must complete before a change request advances.

## Cross-references

- OpenG2P Registry (Base Registry)
- Change request workflow
- Land registry, civil register, and entitlement system use cases

## Notes for synthesis

None. Source is concise and internally consistent. The distinction between the three actor roles (initiator, verifier, approver) and the insistence that evidence review is itself auditable are the load-bearing design decisions worth surfacing in entity pages for the Registry.
