---
title: Core Register Search — standard-neutral search engine in registry core
type: source
slug: >-
  source-gitbook-products-registry-registry-design-partner-register-search-core-search
sources:
  - >-
    gitbook/products/registry/registry/design/partner-register-search/core-search.md
related: []
tags:
  - registry
  - search
  - partner-register
  - sqlalchemy
  - pagination
  - dci
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 88404b21553a34bf2470460d18b7f77e4014586d177f48e58881b4bee556e492
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/partner-register-search/core-search
---
## Origin

GitBook page at `products/registry/registry/design/partner-register-search/core-search.md` in the OpenG2P documentation repo, describing the `PartnerRegisterSearch` engine in `openg2p-registry-core`.

## Summary

`PartnerRegisterSearch` is a wire-format-agnostic search engine in `openg2p-registry-core`. An adapter (e.g., DCI, GraphQL) decodes an inbound request into a `RegisterSearch` struct — containing register mnemonic, filter clause, sort keys, and pagination — and passes it to `search_batch`, which compiles the clause into SQLAlchemy conditions, counts matching root records, paginates, and loads related registers in batches. Column access is guarded by an adapter-supplied allowlist; unknown fields and type-coercion failures become adapter-level errors rather than database errors. Hierarchy loading uses chunked `IN` queries to avoid N+1 patterns, and rendering of results is delegated back to the adapter, which selects an outgoing Jinja template from object storage.

## Key claims

- `RegisterSearch` is a plain struct (register mnemonic, boolean filter clause, ordered sort keys, page number, page size); adapters produce it, core executes it.
- `search_batch` resolves the register definition and SQLAlchemy model from the loaded extension, not from a hard-coded schema.
- The adapter passes an allowlist of permitted column names; the compiler rejects any filter or sort field outside it before touching the database model.
- Types are not declared in the allowlist — they are read from the SQLAlchemy column definition and values are coerced accordingly.
- When no `record_status` predicate is supplied, the compiler automatically adds `record_status = ACTIVE`; an explicit predicate replaces the default.
- Related registers are also filtered to `record_status = ACTIVE` (when that column exists); search predicates are not propagated to related registers.
- Default sort (when adapter supplies none) is `last_approved_at DESC` then `internal_record_id ASC`; `internal_record_id ASC` is always appended as a tiebreaker.
- Hierarchy loading plans all related registers once, then issues one `SELECT … WHERE id IN (…)` per related register type, chunked at 1,000 identifiers, to avoid N+1 queries.
- Loading order: descendants of the searched register → parent registers → siblings of each parent and their descendants; the searched register is not re-attached under its parent to prevent cycles.
- Stitched result dictionaries key child registers as lists and parent registers as single objects, using the snake-case register mnemonic.
- Rendering is performed by the adapter: it resolves an `OutgoingTemplate` for the register + data model, loads a Jinja document from object storage, and renders each stitched root record.
- The DCI adapter uses data model mnemonic `DCI` and writes rendered objects to `data.reg_records`.
- Dotted/nested column paths are not supported; searchable attributes must be concrete columns on the selected register model.
- There is no server-side maximum page size.
- Filters and pagination apply only to the root register, not to related registers.
- Staff search does not use this engine.

## Terminology introduced

- **RegisterSearch** — the wire-format-neutral search request struct consumed by `search_batch`.
- **search_batch** — the core method that compiles, executes, paginates, and returns a stitched page.
- **allowlist** — adapter-supplied list of permitted column names; enforced by the clause compiler before any SQL is issued.
- **search_text** — a special text column where equality/contains use case-insensitive substring matching and starts-with/ends-with use prefix/suffix matching.
- **OutgoingTemplate** — a Jinja document stored in object storage, resolved per (register, data model) pair, used by the adapter to render result rows.
- **stitched dictionary** — the per-root-record dict assembled by the hierarchy loader, keyed by snake-case register mnemonic, with children as lists and parents as single objects.

## Cross-references

- Registry core module (`openg2p-registry-core`)
- DCI partner search adapter (described in sibling page `dci-search.md`)
- Domain extension (defines which registers exist and their relationships)
- Object storage (holds Jinja `OutgoingTemplate` documents)
- Consent field clamping (applied by the adapter after rendering, not by core)

## Notes for synthesis

- The engine is explicitly not used by staff search; synthesis of a staff-search entity page should note the separate path.
- There is no server-side page-size cap, which is a potential operational concern worth flagging in an entity page under known limitations.
- The rendering boundary section describes a pattern (adapter fetches template from object storage, renders, then applies consent clamping) that is a cross-cutting flow across registry core, the outgoing template store, and the consent system — worth capturing in a flow page when those entities are synthesised.
- The source references `dci-search.md` for how DCI-specific choices (column allowlist, identifier-type mapping, response header) are layered on top of this engine; both should be linked from a comparison or entity page covering the partner search surface.
