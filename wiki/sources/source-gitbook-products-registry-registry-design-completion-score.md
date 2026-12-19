---
title: Completion Score Design
type: source
slug: source-gitbook-products-registry-registry-design-completion-score
sources:
  - gitbook/products/registry/registry/design/completion-score.md
related: []
tags:
  - registry
  - completion-score
  - design
  - data-quality
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6fa4a15034e566acb60ab2861973c5550dda98391d1ed117e6910b36b3680f58
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/completion-score
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/completion-score.md`, part of the OpenG2P Registry design documentation.

## Summary

This document specifies the design for calculating and tracking data-completeness scores on individual register records within a Registry instance. Each register section is assigned a weightage, and a section score is computed as `(filled fields / total fields) × section weightage`; the register-level score is the sum of all section scores. Computation is asynchronous: triggered by record creation or update, it flows through a Celery Beat producer into worker tasks that persist results in a dedicated score table. A boolean flag `completion_score_required` on the register definition controls whether scoring is active, enabling operators to disable it during bulk migrations and re-enable it afterwards.

## Key claims

- Completion score is a register-level feature, opt-in per register via `g2p_register_definition.completion_score_required = TRUE`.
- Scores are calculated per-section and summed; each section carries a `section_weightage` float attribute.
- For list sections, total available fields = `fields per record × number of records`, not a flat count.
- Parent-register sections are explicitly excluded from all completion score calculations.
- Computation is event-driven and asynchronous: a queue table (`g2p_completion_score_computation_queue`) tracks pending work with retry counters; Celery Beat + Worker process the queue.
- Triggers are: new REGISTER-RECORD created (via approval or INTAKE_FORM) and REGISTER-RECORD updated (via approved CHANGE_REQUEST), when `completion_score_required = TRUE`.
- Results are stored in a dedicated table `g2p_register_section_completion_score` keyed by `(register_id, internal_record_id, section_id)`.
- Two UI widget types are defined: `WIDGET_COMPLETION_SCORE_SECTION` (section-level) and `WIDGET_COMPLETION_SCORE_REGISTER` (register-level), both rendering `computed / ideal` format.
- Disabling completion score before bulk migration requires setting the flag to `FALSE` before records are created; records migrated with the flag off receive no scores until queue items are added manually.
- Re-enabling the flag scores only records created or updated after the flag is set back to `TRUE`.

## Terminology introduced

- **Register** — the top-level structure consisting of multiple sections; maps to a main table in the registry.
- **Section** — a grouping of fields within a register; belongs to either the main REGISTER TABLE or a child table.
- **LIST SECTION** — a child section that holds multiple records (rows), requiring a per-record field count.
- **Section Weightage** — a float value assigned to each section controlling its contribution to the register-level score.
- **Ideal Score** — the sum of all section weightages for a register; the maximum achievable score.
- **Completion Score** — the actual sum of all computed section scores for a record.
- **`g2p_completion_score_computation_queue`** — the async processing queue model that tracks pending score computations.
- **`g2p_register_section_completion_score`** — the table persisting computed per-section scores per record.
- **`completion_score_required`** — boolean flag on `g2p_register_definition` that gates all score computation.
- **`WIDGET_COMPLETION_SCORE_SECTION` / `WIDGET_COMPLETION_SCORE_REGISTER`** — UI widget identifiers for rendering score progress.

## Cross-references

- Registry (OpenG2P Registry module) — the system this design extends.
- Staff Portal / Staff API — the interface for configuring section weightages and the `completion_score_required` flag.
- Celery Beat and Celery Worker — the async task infrastructure used for score computation.
- INTAKE_FORM and CHANGE_REQUEST — the record-lifecycle events that trigger score computation.
- `g2p_register_definition`, `g2p_register_section` — existing models extended by this design.

## Notes for synthesis

- The document is a design spec, not a description of deployed behavior; whether the implementation fully matches this spec is unknown from the source alone.
- The score table schema is spelled out in the doc; entity synthesis should characterise rather than replicate it, pointing at this source for the column-level detail.
- The migration guidance (section 9) contains operationally important sequencing rules (flag off → migrate → remove widgets) that belong in a playbook or operator guide, not just the entity page.
- No versioning or history of score values is mentioned; only the latest computed score per `(register_id, internal_record_id, section_id)` appears to be retained.
- The relationship between this feature and the broader change-request / approval workflow is implicit (triggers reference approved CHANGE_REQUESTs) but not fully specified here.
