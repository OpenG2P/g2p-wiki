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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 6339e1f8bd5cbfe8ad192ab3e72bcbbe8c81f9adb14b05dd0b7b7eb4e9915074
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/audit-ability-and-trace-ability
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/audit-ability-and-trace-ability.md`, part of the Base Registry features section.

## Summary

The Base Registry provides end-to-end traceability across the full data lifecycle by recording, for every change request, who initiated the change, who verified the supporting evidence, and who approved execution. These records are stored as immutable logs with timestamps and optional digital signatures, making the registry suitable for legally or regulatorily accountable systems such as land registries, civil registers, and entitlement systems. The source distinguishes two complementary mechanisms: change-request workflow audit (the who-did-what trail) and record version history (append-only snapshots of committed register state). A change request may include documentary evidence — certifications, photographs, affidavits, or structured data payloads — and verifiers and approvers must explicitly review or acknowledge that evidence before the request proceeds; this review step is itself part of the auditable record.

## Key claims

- Every change request records the identity of the initiator, verifier, and approver.
- The registry maintains immutable logs for each workflow step, including timestamps and digital signatures where applicable.
- Change-request workflow audit and record version history are described as complementary, not the same mechanism: audit tracks the approval chain; version history stores append-only snapshots of committed register state.
- Documentary evidence (certifications, photographs, affidavits, structured data payloads) can be attached to a change request; the registry stores references to this evidence rather than the evidence itself.
- Verifiers and approvers must explicitly review or acknowledge attached evidence before a change request can proceed — this is an enforced step, not optional.
- Evidence review is recorded and can be audited later to establish whether due process was followed.
- The audit trail is explicitly positioned as making the registry suitable for legal and regulatory accountability contexts.

## Terminology introduced

- **Change request** — the unit of proposed data mutation in the registry; carries an approval chain (initiator → verifier → approver).
- **Change-request workflow audit** — the immutable record of who acted at each approval stage, distinct from version history.
- **Record version history** — append-only snapshots of committed register state; referenced but not fully described here.
- **Evidence handling** — the mechanism for attaching and enforcing review of documentary evidence within a change request.

## Cross-references

- Base Registry (the system providing these capabilities)
- Version History feature (stores append-only snapshots of committed register state; linked from the hint block)
- Version History design (referenced as the authoritative design document for snapshot and document-promotion persistence)

## Notes for synthesis

- The source draws a clear conceptual boundary between the approval-chain audit trail and version history snapshots — entity pages for the registry should preserve this distinction rather than conflating the two.
- "Stores references to the evidence" implies evidence is stored externally (document store or object storage) with only pointers held in the registry; synthesis should verify whether the evidence storage backend is documented elsewhere.
- Digital signatures are mentioned as applicable in some cases ("when applicable") — the conditions under which they are or are not applied are not specified here.
