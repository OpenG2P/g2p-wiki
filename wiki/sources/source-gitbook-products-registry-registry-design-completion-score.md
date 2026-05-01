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
  - data-model
  - celery
  - api
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 9c38ec2b14aeb1104f95c032e6a4e20150057dc9040808fe659a3657926b1253
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/completion-score.md`, part of the OpenG2P Registry product design documentation.

## Summary

This document specifies the design for calculating and tracking completion scores within a registry instance. A completion score represents the percentage of required fields filled across a register's sections, weighted by per-section weightage values. Score computation is asynchronous, triggered by record creation or update events when the register definition has `completion_score_required = TRUE`, and processed via a Celery Beat producer and worker pipeline backed by a dedicated queue table. Both metadata APIs (ideal scores) and data APIs (computed scores) are defined, along with two UI widgets for rendering section-level and register-level progress indicators.

## Key claims

- A register is composed of sections; each section has a `section_weightage` (Float) that contributes to the total completion score.
- Section Score = (Filled Fields / Total Fields) × Section Weightage; Register Score = sum of all section scores.
- For list sections, Total Fields = (fields per record) × (number of records), and filled fields are summed across all records.
- PARENT-REGISTER sections are explicitly excluded from completion score calculations.
- Completion score computation is gated on `g2p_register_definition.completion_score_required = TRUE`.
- Triggers for recomputation: creation of a new REGISTER-RECORD (via approval or INTAKE_FORM) or update via an approved CHANGE_REQUEST.
- A queue table `g2p_completion_score_computation_queue` tracks pending computations with status, timestamp, and retry counter fields.
- Computed scores are stored in a new model `g2p_register_section_completion_score` with fields: `register_id`, `internal_record_id`, `section_id`, `computed_section_completion_score`, `computed_timestamp`.
- Four data/metadata API operations are defined: `get_ideal_completion_score_for_register`, `get_ideal_completion_score_for_section`, `get_computed_completion_score_for_section`, `get_computed_completion_score_for_record`.
- UI widget `WIDGET_COMPLETION_SCORE_SECTION` displays section-level progress (e.g., `7.5 / 10`); `WIDGET_COMPLETION_SCORE_REGISTER` displays register-level progress (e.g., `56.5 / 80`) in the header.

## Terminology introduced

- **Register** — a structured data container made up of multiple sections.
- **Section** — a grouping of fields within a register, belonging to either the main REGISTER TABLE or a child table.
- **LIST SECTION** — a child section that holds multiple records; scored by aggregating filled fields across all records.
- **section_weightage** — a Float attribute on `g2p_register_section` representing the section's contribution weight to the overall register completion score.
- **completion_score_required** — a Boolean flag on `g2p_register_definition` that enables completion score tracking for a register.
- **g2p_register_section_completion_score** — new model storing per-section computed scores per record.
- **g2p_completion_score_computation_queue** — queue model tracking async score computation jobs.
- **WIDGET_COMPLETION_SCORE_SECTION** — UI widget rendering section-level completion progress.
- **WIDGET_COMPLETION_SCORE_REGISTER** — UI widget rendering register-level completion progress in the header.

## Cross-references

- Registry module (OpenG2P Registry product)
- Register definition (`g2p_register_definition` model)
- Register section (`g2p_register_section` model)
- Celery Beat and Celery Worker (async task processing infrastructure)
- INTAKE_FORM (record creation pathway)
- CHANGE_REQUEST (record update pathway)
- Staff API (configuration endpoints for section weightage and register definition flags)

## Notes for synthesis

- The document is a design spec, not implementation confirmation; it does not indicate whether this feature has been fully implemented or is still planned.
- The API section lists endpoint purposes but does not specify HTTP methods or URL paths, which limits entity-page public surface documentation.
- No mention of how completion scores interact with eligibility determination or reporting features — synthesis passes covering those topics should check for linkage.
