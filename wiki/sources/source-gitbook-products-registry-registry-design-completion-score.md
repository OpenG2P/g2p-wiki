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
  - api
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 9c38ec2b14aeb1104f95c032e6a4e20150057dc9040808fe659a3657926b1253
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/completion-score
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/completion-score.md`, part of the OpenG2P Registry product documentation.

## Summary

This document specifies the design for calculating and tracking completion scores for registers within a Registry instance. A completion score represents the percentage of required fields filled across a register's weighted sections. Scores are computed asynchronously via a Celery Beat producer and worker pipeline triggered on record creation or update, but only when the `completion_score_required` flag is enabled on the register definition. Two new data models are introduced (`g2p_register_section_completion_score` and `g2p_completion_score_computation_queue`), and existing models (`g2p_register_section`, `g2p_register_definition`) receive new attributes. Four REST APIs and two UI widgets expose the computed and ideal scores.

## Key claims

- A Register consists of Sections (in the main register table or child tables), each with a `section_weightage` float attribute.
- Section Score = (Filled Fields / Total Fields) × Section Weightage; the register's completion score is the sum of all section scores.
- For list sections, Total Fields = (fields per record) × (number of records), and Filled Fields is summed across all records.
- PARENT-REGISTER sections are explicitly excluded from completion score calculations.
- Score computation is triggered only when `g2p_register_definition.completion_score_required = TRUE`, on record creation (via approval or INTAKE_FORM) or update (via approved CHANGE_REQUEST).
- A queue model (`g2p_completion_score_computation_queue`) holds pending computations with status, timestamp, and retry counter fields.
- Celery Beat acts as producer; Celery Worker computes scores and writes results to `g2p_register_section_completion_score`.
- Staff APIs allow configuring section weightage and the `completion_score_required` flag.
- Metadata APIs (`get_ideal_completion_score_for_register`, `get_ideal_completion_score_for_section`) return ideal (maximum possible) scores.
- Data APIs (`get_computed_completion_score_for_section`, `get_computed_completion_score_for_record`) return actual computed scores per record.
- Two UI widgets exist: `WIDGET_COMPLETION_SCORE_SECTION` (section-level, placed within section in UI schema) and `WIDGET_COMPLETION_SCORE_REGISTER` (register-level, placed in header); both display in `Computed / Ideal` format.

## Terminology introduced

- **Completion Score** — percentage-like weighted measure of required-field fill rate across a register's sections.
- **Section Weightage** (`section_weightage`) — float weight assigned to a section that governs its contribution to the overall register score.
- **Ideal Score** — sum of all section weightages; the maximum achievable completion score for a register.
- **List Section** — a child section containing multiple records; its field count scales by number of records.
- **PARENT-REGISTER section** — a section type excluded from completion score calculations.
- **`completion_score_required`** — boolean flag on `g2p_register_definition` that gates whether completion scores are computed for a register.
- **`g2p_register_section_completion_score`** — new model storing per-section computed scores keyed by `register_id`, `internal_record_id`, and `section_id`.
- **`g2p_completion_score_computation_queue`** — new queue model tracking pending score computations with retry and status fields.
- **`WIDGET_COMPLETION_SCORE_SECTION`** / **`WIDGET_COMPLETION_SCORE_REGISTER`** — UI widgets rendering section-level and register-level completion progress.

## Cross-references

- Registry (OpenG2P Registry product)
- Register Definition (`g2p_register_definition`)
- Register Section (`g2p_register_section`)
- INTAKE_FORM and CHANGE_REQUEST workflows within the Registry
- Celery Beat and Celery Worker (async task processing infrastructure)
- Django ORM models (queue and score storage)
- Staff API and REST API layer of the Registry

## Notes for synthesis

- The document is a design spec, not implementation documentation; actual model field names and API endpoint paths may differ in the implemented code.
- API endpoint URLs are not specified — only resource names and input/output contracts are given.
- No mention of how scores interact with eligibility determination or downstream benefit programmes; that linkage, if any, must be sourced elsewhere.
- The document does not address what happens to existing scores when section weightages are reconfigured after data has been collected.
