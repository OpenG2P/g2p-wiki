---
title: Audit-ability & Trace-ability
type: source
slug: >-
  source-gitbook-products-registry-registry-features-audit-ability-and-trace-ability
sources:
  - >-
    gitbook/products/registry/registry/features/audit-ability-and-trace-ability.md
related:
  - concept-change-management
tags:
  - registry
  - audit
  - traceability
  - change-management
  - evidence
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 39a310e6ee2fe48b236f9502ef67c0740402c94da357e1ad78fdf197fe5420ef
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/audit-ability-and-trace-ability
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/audit-ability-and-trace-ability.md`, part of the OpenG2P Base Registry product documentation.

## Summary

The Base Registry provides end-to-end traceability for all data lifecycle events by recording who initiated, verified, and approved every change request, along with timestamps and optional digital signatures. The registry maintains immutable logs for each workflow step, making it suitable for legally and regulatorily accountable systems such as land registries, civil registers, and entitlement systems. Change requests can include documentary evidence (certifications, photographs, affidavits, structured data payloads), which verifiers and approvers must explicitly review before the change proceeds. This evidence review is captured in the traceability record so that due process can be audited retrospectively.

## Key claims

- Every change request records the initiator, verifier (of supporting evidence), and approver, forming a complete chain of custody.
- The registry maintains immutable logs for each step of the change workflow, including timestamps and digital signatures where applicable.
- The registry is explicitly positioned as suitable for systems requiring legal or regulatory accountability (land registries, civil registers, entitlement systems).
- Documentary evidence (certifications, photographs, affidavits, structured data) can be attached to a change request as references.
- Verifiers and approvers must explicitly review or acknowledge attached evidence before a change request can proceed.
- Evidence review is part of the traceability record and can be audited to confirm due process was followed.

## Terminology introduced

- **Base Registry** — the core OpenG2P registry component providing the audit and traceability infrastructure.
- **Change request** — the unit of work for modifying registry data; carries actor metadata, evidence references, and workflow state.
- **Evidence handling** — the capability to attach and require explicit review of documentary or structured evidence as part of a change request workflow.

## Cross-references

- Base Registry (the product this feature belongs to)
- Registry change management / change request workflow
- Land registry, civil register, and entitlement system use cases (cited as target deployment contexts)

## Notes for synthesis

- The source does not specify the storage mechanism for evidence references (e.g., object store, database column) — synthesis should look for corroborating detail in schema or deployment docs.
- "Digital signatures when applicable" is qualified but not elaborated; the conditions under which signatures are used are unspecified.
- No API surface for querying audit logs is described here; any endpoint details would need to come from other sources.
