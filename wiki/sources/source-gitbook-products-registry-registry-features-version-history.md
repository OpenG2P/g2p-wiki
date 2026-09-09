---
title: Version History — Registry Features
type: source
slug: source-gitbook-products-registry-registry-features-version-history
sources:
  - gitbook/products/registry/registry/features/version-history.md
related: []
tags:
  - registry
  - version-history
  - audit
  - change-management
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 721d7b3ef03aae1f0b08d91ebd65bebf44fdd1be8154754827f5ef576fb27ce2
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/version-history
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/version-history.md`, part of the OpenG2P Registry product documentation.

## Summary

OpenG2P Registry maintains an append-only version history of every approved change to primary and child register records, stored as snapshot rows in per-register history tables (`g2p_register_history_*`). Version history is written only after a change request is approved (or on first intake ingest), not at the proposal stage. Supporting document promotions and computed score changes are tracked in separate history tables. Staff can browse a record's full ledger of approved states by date and change request via the Staff Portal, with each version retaining initiator and approver metadata. Program application registers are explicitly excluded from this mechanism. Viewing version history requires the `registerHistory:view` permission.

## Key claims

- Version history is append-only and records every approved change to primary and child register records.
- History rows are written to per-register tables named with the pattern `g2p_register_history_*`.
- Document promotions are stored in `g2p_register_document_history`, separate from binary object catalog records.
- Score history is kept in its own dedicated table, written when a score compute job completes.
- Intake-created records also write history rows, keyed by submission id rather than change request id.
- Program application registers do not participate in register version history.
- Version history is the post-approval ledger only; proposed state lives in the shadow/change-request stage and is not recorded until approval.
- Access is gated by the `registerHistory:view` permission.
- Version history is explicitly distinct from workflow audit (who verified or approved a CR) and platform write-operation audit — the latter is covered by a separate Audit-ability & Trace-ability feature.

## Terminology introduced

- **Version history** — the append-only ledger of approved record states in the Registry; distinct from workflow audit.
- **Register history tables** (`g2p_register_history_*`) — per-register snapshot tables holding approved record versions.
- `g2p_register_document_history` — table recording document promotion events (pending attachment → live section document).
- **Document promotion** — the act of moving a pending supporting document attachment into a live section of a register record; each promotion is audited separately.
- **Intake-aware history** — history rows written on first-create via intake form, keyed by submission id when no change request exists.
- `registerHistory:view` — the permission required to access the version history view in the Staff Portal.

## Cross-references

- Change Management & Approval Workflow — the upstream process that gates all registry mutations; version history is written only after approval.
- Audit-ability & Trace-ability — the separate feature covering workflow audit (who verified/approved a change request) and platform write-operation audit.
- Staff Portal — the UI surface where staff browse a record's Version History view.
- Score compute jobs — the process that triggers score history writes.

## Notes for synthesis

- The source explicitly scopes out program application registers from version history without explaining why; the entity synthesis pass should flag this as a design decision worth capturing if rationale appears elsewhere.
- The distinction between version history, workflow audit, and platform write-operation audit is important for entity pages on registry and on change management — these are three separate audit surfaces.
- The `g2p_register_history_*` naming pattern implies one history table per register type; the synthesis pass should verify whether migration files confirm this pattern.
