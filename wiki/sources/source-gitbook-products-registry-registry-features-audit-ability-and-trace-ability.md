---
title: Audit-ability & Trace-ability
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
  - data-lifecycle
  - compliance
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 39a310e6ee2fe48b236f9502ef67c0740402c94da357e1ad78fdf197fe5420ef
---
## Origin

This source is from the OpenG2P GitBook documentation at `gitbook/products/registry/registry/features/audit-ability-and-trace-ability.md`, describing the audit and traceability capabilities of the Base Registry.

## Summary

The Base Registry provides end-to-end traceability for all data lifecycle events, recording who initiated, verified, and approved each change request. It maintains immutable logs with timestamps and digital signatures at every workflow step, making it suitable for legally and regulatorily accountable systems such as land registries, civil registers, and entitlement systems. Change requests can include documentary evidence (certifications, photographs, affidavits, structured data), and verifiers and approvers must explicitly review that evidence before a change proceeds. The evidence review itself is part of the traceability record, enabling post-hoc auditing to confirm whether due process was followed.

## Key claims

- Every change request records who initiated the change, who verified the supporting evidence, and who approved the change for execution.
- The registry maintains immutable logs for each workflow step, including timestamps and digital signatures where applicable.
- The registry is described as suitable for systems requiring legal or regulatory accountability, including land registries, civil registers, and entitlement systems.
- Change requests can include documentary evidence such as certifications, photographs, affidavits, or structured data payloads.
- Verifiers and approvers must explicitly review or acknowledge attached evidence before a change request can proceed.
- Evidence review is included in the traceability record and can be audited later to establish whether due process was followed.

## Terminology introduced

- **Base Registry** — the OpenG2P registry component providing core data management and lifecycle tracking.
- **Change request** — a formal unit of registry modification that captures initiator, verifier, approver, and attached evidence.
- **Immutable logs** — audit records that cannot be altered after creation, used to establish accountability.
- **Evidence handling** — the sub-feature allowing documentary proof to be attached to and reviewed as part of a change request.

## Cross-references

- Base Registry (OpenG2P registry product)
- Change management and approval workflow feature
- Audit log feature

## Notes for synthesis

The source is brief and does not specify the technical mechanism by which immutability is enforced (e.g., append-only storage, cryptographic chaining). It also does not clarify whether "digital signatures" are mandatory or optional. The claim that verifiers and approvers "must explicitly" review evidence implies an enforcement mechanism in the workflow, but no detail is given on how that is technically enforced.
