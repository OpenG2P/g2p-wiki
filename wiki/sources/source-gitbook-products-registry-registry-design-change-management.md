---
title: 'Registry Design: Change Management'
type: source
slug: source-gitbook-products-registry-registry-design-change-management
sources:
  - gitbook/products/registry/registry/design/change-management.md
related: []
tags:
  - registry
  - change-management
  - approval-workflow
  - audit
  - openg2p
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: high
source_hash: ac5ea4f141911bdece0655fb9443ae610874a46347e4c8de7c575adff5582ed9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/change-management
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/change-management.md`, part of the OpenG2P Registry product documentation under the Design section.

## Summary

Every mutation to registry data is staged as a change request (change log) before being committed to the master register table. The `g2p_register_change_log` table is the central staging area, holding the proposed payload, source channel, initiator identity, and approval status. Change requests may require one or more verifications (configured per section/operation) before becoming eligible for approval. Approval executes atomically in a single transaction: snapshot written to history table, values upserted into the register table, and change log status updated. The base service class `g2p_register_service` provides the change management API, with domain-specific services extending it to implement `validate_change_log` with their own business rules.

## Key claims

- No registry record (new or updated) is written to the master register table until its change request is approved — this is a core design principle.
- All proposed changes are staged in `g2p_register_change_log`, which carries the change payload as a JSONB document, source channel, initiator, and approval status (pending / approved / rejected).
- Supporting documents can be attached to a change request via `g2p_register_change_log_documents`; documents themselves are stored in MinIO.
- Verifications are tracked in `g2p_register_verifications`; the number required is configurable per section (operation), and all must pass before approval is possible.
- The approval flow runs in a single transaction: (1) insert snapshot into domain-specific history table via dynamic SQL, (2) upsert approved values into domain-specific register table, (3) update change log status fields.
- Auto-approval can be configured per section per source channel, enabling trusted ingestion channels to bypass manual review.
- `g2p_register_service` is a base service class; all domain register services extend it. The `validate_change_log` method is abstract and must be implemented by each domain service with domain-specific validation logic.
- Dynamic SQL is used to resolve the correct history and register tables from the register mnemonic at approval time.

## Terminology introduced

- **Change request / change log** — the internal term for a staged, pending modification to registry data; stored as a row in `g2p_register_change_log`.
- **Change payload** — a JSONB document containing the proposed field values for a change request.
- **Source channel** — identifies the origin of a change request (staff portal, partner API, ingestion pipeline); used to determine auto-approval eligibility.
- **Section / operation** — a named subdivision of a register that governs how many verifications are required and whether auto-approval applies.
- **Auto-approval** — a configuration per section per source channel that causes a change request to be created and immediately approved without manual intervention.
- **Register mnemonic** — a short identifier for a register, used at runtime to resolve the correct domain-specific history and register tables via dynamic SQL.
- **`g2p_register_service`** — the base service class providing the full change management API; extended by all domain register services.

## Cross-references

- OpenG2P Registry (the product this design belongs to)
- Staff portal (a source channel)
- Partner API (a source channel)
- Ingestion pipeline (a source channel)
- MinIO (document storage backend)
- `g2p_register_change_log` table
- `g2p_register_change_log_documents` table
- `g2p_register_verifications` table
- Change management and approval workflow feature page (`gitbook/products/registry/registry/features/change-management-and-approval-workflow.md`)

## Notes for synthesis

- The source enumerates all columns of three tables (`g2p_register_change_log`, `g2p_register_change_log_documents`, `g2p_register_verifications`) and all methods of `g2p_register_service`. Entity pages should characterise these rather than reproduce the column lists; the source file is the authoritative reference.
- Use of dynamic SQL to resolve domain-specific tables from a register mnemonic is an architectural decision worth capturing in the entity rationale — it enables a generic base class to serve multiple domain registers without per-domain approval code.
- The `validate_change_log` abstract method is a notable extension point; entity synthesis should flag this as the place where domain business rules are enforced.
- A companion feature page exists at `../features/change-management-and-approval-workflow.md` and may contain additional detail not present here.
