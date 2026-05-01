---
title: Research Queue
type: research-queue
slug: research-queue
sources: []
related: []
tags:
  - meta
created: '2026-05-01'
updated: '2026-05-01'
confidence: high
---

# Research Queue

Open questions, gaps, and ambiguities the wiki has identified but not fully
resolved. Surfaced during querying, ingestion, or lint passes. Each entry has
a status (`open`, `in-progress`, `resolved`, `not-applicable`). Resolved
entries move to the bottom with the page or commit that resolved them.

## Open

### tables-version-history
- **Question:** Do Tables get full version history the way Registers do? The concepts source explicitly flags that Programme Registers lack version history but is silent on Tables.
- **Surfaced:** 2026-05-01, during a REPL query about the Registry data model.
- **Where to look:** [[source-gitbook-products-registry-registry-concepts]] (the source that flagged the asymmetry); the Base Registry data model docs; [[entity-openg2p-registry-gen2-core]] migrations under `raw/repos/openg2p-registry-gen2-core/db/`.
- **Status:** open

## Resolved

_(none yet)_
