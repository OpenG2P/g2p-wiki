---
title: Completion Score — Registry Design Document
type: source
slug: source-gitbook-products-registry-registry-design-completion-score
sources:
  - gitbook/products/registry/registry/design/completion-score.md
related:
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - completion-score
  - design
  - celery
  - data-quality
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 9c38ec2b14aeb1104f95c032e6a4e20150057dc9040808fe659a3657926b1253
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/completion-score
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/completion-score.md` — the official design document for the completion score feature in the OpenG2P Registry Gen2 system.

## Summary

The completion score feature tracks data quality for registry records by computing a weighted percentage of filled fields across a register's sections. Each section is assigned a `section_weightage` float; a section score is computed as `(filled_fields / total_fields) × section_weightage`, and the record-level score is the sum of all section scores against the sum of all weightages. Computation is asynchronous: trigger events (record creation via approval or intake form, or record update via approved change request) enqueue work into `g2p_completion_score_computation_queue`, which Celery Beat picks up and Celery Workers process. Scores are persisted per-section per-record in a dedicated table. Two UI widgets render section-level and register-level progress as `computed / ideal` scores. The feature is opt-in per register via a `completion_score_required` boolean on `g2p_register_definition`.

## Key claims

- Completion score = sum of all section scores; section score = `(filled_fields / total_fields) × section_weightage`.
- For list sections (child sections with multiple records), `total_fields = fields_per_record × number_of_records` and filled fields are summed across all records.
- PARENT-REGISTER sections are explicitly excluded from completion score calculations.
- The feature is enabled per register via `g2p_register_definition.completion_score_required = TRUE`.
- Score computation is triggered on: new REGISTER-RECORD created (via approval or INTAKE_FORM), or REGISTER-RECORD updated via an approved CHANGE_REQUEST.
- A dedicated queue model `g2p_completion_score_computation_queue` tracks pending computations with fields for retry count and processing status.
- Celery Beat acts as producer (retrieves queue items); Celery Workers compute and persist section scores into `g2p_register_section_completion_score`.
- Three data model changes: new `g2p_register_section_completion_score` table, `section_weightage` column added to `g2p_register_section`, `completion_score_required` boolean added to `g2p_register_definition`.
- Four API operations: two metadata APIs (ideal score for register/section), two data APIs (computed scores per section and per record).
- Two UI widget types: `WIDGET_COMPLETION_SCORE_SECTION` (section-level) and `WIDGET_COMPLETION_SCORE_REGISTER` (register header-level), both displaying `computed / ideal` format.

## Terminology introduced

- **Completion score** — weighted percentage indicating how much of a register record's required fields are filled.
- **Section weightage** (`section_weightage`) — a float value assigned to each section that controls its contribution to the overall register score.
- **Ideal score** — sum of all section weightages for a register; the theoretical maximum completion score.
- **Actual score** — sum of all computed section scores for a specific record.
- **List section** — a child section containing multiple records; scored by aggregating filled fields across all records.
- **PARENT-REGISTER section** — a section type that is excluded from completion score calculations.
- **`g2p_completion_score_computation_queue`** — the async work queue that records pending score computation jobs.
- **`WIDGET_COMPLETION_SCORE_SECTION`** / **`WIDGET_COMPLETION_SCORE_REGISTER`** — UI schema widget types for displaying section- and register-level completion progress.

## Cross-references

- Registry Gen2 core (owns `g2p_register_definition`, `g2p_register_section`, and the new `g2p_register_section_completion_score` table)
- Registry Gen2 Celery worker (executes the async score computation pipeline)
- Registry Gen2 Staff Portal UI (hosts the completion score widgets)
- Change Request module (approved change requests trigger score recomputation)
- Intake Form module (new records created via intake form trigger score computation)

## Notes for synthesis

- The design document does not specify whether the queue table is partitioned or how stale/failed entries are cleaned up — the retry counter exists but no maximum retry or dead-letter behaviour is described.
- The document describes the data model fields by name and type but does not specify DB-level constraints (indexes, uniqueness) — migration files are the authoritative source for those.
- No mention of how the feature interacts with bulk ingestion (partner ingest flow) — it is unclear whether bulk-created records also enqueue completion score jobs or whether that path is out of scope.
- The UI data flow implies the frontend makes separate calls to metadata and data APIs on every render; no caching or batching strategy is mentioned.
