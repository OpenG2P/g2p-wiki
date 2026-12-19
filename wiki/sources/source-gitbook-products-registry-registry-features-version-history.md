---
title: 'Registry Features: Version History'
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
  - staff-portal
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 56d782ac8cf5157b9ed1597020e76811c070f8a8ef288ca2d936c0884b1b9661
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/version-history
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/version-history.md` in the OpenG2P documentation repository.

## Summary

OpenG2P Registry maintains an append-only version history of every approved change to primary and child register records, storing snapshots in per-register history tables (`g2p_register_history_*`). Version history is distinct from workflow audit (who verified or approved a change request) — it records post-approval record state, not the approval trail itself. Each snapshot is linked to its originating change request or, for intake-path creates, to the submission id. Supporting document promotions and computed score changes are tracked in separate dedicated history tables. Staff can browse version history by date in the Staff Portal, subject to the `registerHistory:view` permission; program application registers are explicitly excluded from this mechanism.

## Key claims

- Version history is append-only and stores record snapshots in per-register tables named `g2p_register_history_*`.
- Supporting document promotions are recorded in `g2p_register_document_history`, separately from the binary object catalog.
- Computed scores have their own score history table, written when a score compute job completes.
- Program application registers do not participate in register version history.
- A history snapshot is written only after change request approval (or intake approval); the shadow/change-request stage holds the proposed state and is not itself a history record.
- First creates via the intake path write history keyed by submission id when there is no change request.
- Viewing version history requires the `registerHistory:view` permission.
- Version history supports grievance redressal, audit, and point-in-time investigation use cases.

## Terminology introduced

- **Version history** — the append-only ledger of approved record states in the Registry; distinct from workflow audit.
- **`g2p_register_history_*`** — per-register snapshot tables that store approved record state.
- **`g2p_register_document_history`** — table recording document promotion events (when pending attachments become live section documents).
- **Document promotion** — the event of a supporting document moving from pending/attachment state to a live section document; each promotion is audited separately.
- **Intake-aware history** — history records created via the intake path, keyed by submission id rather than a change request id.

## Cross-references

- Change Management & Approval Workflow — the upstream process whose approvals trigger history snapshot writes.
- Staff Portal — the UI surface where staff browse version history by date and change request.
- Audit-ability & Trace-ability — the separate mechanism for workflow audit (who verified or approved a change request), explicitly distinguished from version history.
- Registry (primary and child registers) — the data entities whose records are snapshotted.
- Intake form ingest path — an alternate trigger for history writes when records are created without a change request.

## Notes for synthesis

- The source draws a clear architectural boundary: version history is post-approval state ledger; workflow audit is a separate concern. Entity pages for the Registry should preserve this distinction rather than conflating the two.
- Program application registers are excluded from version history without an explanation of why — this is a notable gap worth flagging if entity synthesis covers the program application register type.
- The source mentions "subject-scoped discovery" for querying previous versions but does not elaborate on what this means operationally; synthesis passes should note this as potentially underspecified.
