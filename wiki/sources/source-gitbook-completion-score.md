---
title: "Completion Score — Registry Design Document"
type: source
slug: source-gitbook-completion-score
sources: [gitbook/products/registry/registry/design/completion-score.md]
related: []
tags: [registry, completion-score, design, data-quality]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook design document at `gitbook/products/registry/registry/design/completion-score.md`, part of the OpenG2P Registry product documentation.

## Summary

This document specifies the design for calculating and tracking completion scores for records within an OpenG2P Registry instance. A completion score represents the percentage of required fields filled across a register's sections, where each section carries a configurable weightage. The actual register score is the sum of per-section scores; the ideal score is the sum of all section weightages. Score computation is triggered asynchronously via a Celery Beat/Worker pipeline whenever a register record is created or updated (subject to a per-register opt-in flag). Two new data models store the computation queue and the computed section scores, and two UI widgets surface section-level and register-level progress in the operator interface.

## Key claims

- A register is composed of sections (in the main register table or child tables); each section has a `section_weightage` (Float) that drives score weighting.
- Section Score = (Filled Fields / Total Fields) × Section Weightage; for list sections, Total Fields = fields per record × number of records.
- Register Completion Score = sum of all section scores; Ideal Score = sum of all section weightages.
- Parent-register sections are explicitly excluded from completion score calculations.
- Score computation is opt-in per register via `g2p_register_definition.completion_score_required` (Boolean).
- Computation is triggered on record creation (via approval or INTAKE_FORM) and on record update (via approved CHANGE_REQUEST).
- A queue model (`g2p_completion_score_computation_queue`) tracks pending computations with retry counters and processing status.
- Scores are persisted in a new model `g2p_register_section_completion_score`, keyed by `register_id`, `internal_record_id`, and `section_id`.
- Four APIs are defined: two metadata APIs (ideal score for register; ideal score for section) and two data APIs (computed scores per section; total computed score per record).
- Two UI widgets are specified: `WIDGET_COMPLETION_SCORE_SECTION` (e.g. `7.5 / 10`) placed within sections, and `WIDGET_COMPLETION_SCORE_REGISTER` (e.g. `56.5 / 80`) placed in the register header.

## Terminology introduced

- **Completion Score** — the weighted sum of filled-field ratios across all sections of a register record.
- **Section Weightage** (`section_weightage`) — a float value assigned to a register section that controls its contribution to the overall completion score.
- **Ideal Score** — the sum of all section weightages for a register; the maximum achievable completion score.
- **List Section** — a child section containing multiple records; its total field count is fields-per-record × number-of-records.
- **REGISTER TABLE** — the main table of a register, as opposed to child tables.
- **PARENT-REGISTER** — a section type whose records are excluded from completion score calculations.
- **g2p_register_section_completion_score** — new model storing per-section computed scores for each record.
- **g2p_completion_score_computation_queue** — queue model tracking pending and in-flight score computations.
- **WIDGET_COMPLETION_SCORE_SECTION** — UI widget displaying section-level completion progress.
- **WIDGET_COMPLETION_SCORE_REGISTER** — UI widget displaying register-level completion progress.
- **completion_score_required** — Boolean flag on `g2p_register_definition` that enables completion score tracking for a register.
- **internal_record_id** — a string identifier for a record within a register, used as a key in score storage and APIs.

## Cross-references

- OpenG2P Registry (the product this design belongs to)
- Register Definition (`g2p_register_definition`) — existing model extended with `completion_score_required`
- Register Section (`g2p_register_section`) — existing model extended with `section_weightage`
- Celery Beat and Celery Worker — async task infrastructure used for score computation
- INTAKE_FORM — record creation pathway that triggers score computation
- CHANGE_REQUEST — record update pathway that triggers score computation

## Notes for synthesis

- The document is a design spec, not a post-implementation description; actual deployed field names and model shapes may differ from those described here.
- The API section names endpoints but does not provide HTTP methods or URL paths — the entity synthesis pass should supplement from OpenAPI specs if available.
- No mention of how section weightages are initially seeded or who configures them in production deployments; this is a gap worth flagging in an entity page for the Registry.
- The document does not specify what happens to queued items when `completion_score_required` is toggled off mid-flight.
- No versioning or migration strategy is described for the two new models.
