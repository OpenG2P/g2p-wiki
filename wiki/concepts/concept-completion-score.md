---
title: "Completion Score"
type: concept
slug: concept-completion-score
sources:
  - raw/gitbook/products/registry/registry-design/completion-score.md
  - raw/gitbook/products/registry/registry-design/score-computation-framework.md
  - raw/gitbook/products/registry/registry-features/readme.md
related:
  - source-gitbook-products-registry-registry-design-completion-score
  - source-gitbook-products-registry-registry-design-score-computation-framework
  - source-gitbook-products-registry-registry-features-readme
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - concept-change-management
  - concept-metadata-driven-extensibility
  - concept-registry-vs-register
tags:
  - registry
  - concept
  - data-quality
  - scoring
created: 2026-05-02
updated: 2026-05-02
confidence: medium
---

## Definition

Completion Score is a data-quality metric built into the OpenG2P Registry Gen2 platform that represents the percentage of required fields filled across a register's weighted sections. The platform tracks two score variants: an **ideal score** (the maximum achievable percentage based on the register's schema — what 100% completion would look like for a given section or register) and a **computed score** (the actual current percentage based on what a record or section actually contains). Scores are computed at three granularities: per-register, per-section, and per-record. A separate but related concept — the **Score Computation Framework** — extends this to asynchronous, domain-specific scores (e.g., PMT Score, FSF Score) that are automatically recomputed whenever an approved Change Request modifies a record.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — the Staff Portal API exposes four completion-score endpoints: `POST /completion-score/get_ideal_completion_score_for_register`, `get_ideal_completion_score_for_section`, `get_computed_completion_score_for_section`, `get_computed_completion_score_for_record`. All require the `completionScore:view` permission.
- [[entity-openg2p-registry-gen2-celery]] — the Score Computation Framework (per [[source-gitbook-products-registry-registry-design-score-computation-framework]]) is designed as an asynchronous process, suggesting Celery workers are responsible for recomputing scores after approved change requests.
- [[source-gitbook-products-registry-registry-design-completion-score]] — the authoritative design document specifying how completion scores are defined, weighted by section, and tracked per register instance.
- [[source-gitbook-products-registry-registry-design-score-computation-framework]] — extends the completion score concept to domain-specific asynchronous score computation triggered by approved change requests; covers PMT Score, FSF Score, and other configurable scoring functions.
- [[source-gitbook-products-registry-registry-features-readme]] — lists completion scoring as one of the fifteen features of the Registry platform.

## Variants and decisions

**Completion Score vs Score Computation Framework:** Completion Score is a built-in, schema-derived metric (percentage of required fields filled) available without configuration. The Score Computation Framework is a planned extension that allows domain implementers to plug in arbitrary scoring functions (PMT, FSF, custom) that run asynchronously on change-request approval. Implementers must decide which scoring functions to configure for a given domain registry.

**Score granularity:** The platform supports scoring at register, section, and record levels. Implementers must decide which granularity to surface in the Staff Portal UI — section-level scores are more actionable for data-entry operators; register-level scores are more useful for programme managers monitoring data quality across a population.

**Weighting:** Sections contribute differently to the overall register score based on configured weights. Domain implementers must define section weights when setting up a register; the default weighting strategy is not specified in available sources.

**Async trigger:** The Score Computation Framework recomputes scores whenever an approved Change Request modifies a record. This means score values may lag behind data entry until the asynchronous job runs — a tradeoff between real-time accuracy and system load. The Score Computation Framework is marked as a planned (not yet released) feature in [[source-gitbook-products-registry-registry-design-score-computation-framework]].

## Related concepts

- [[concept-change-management]] — Score Computation Framework scores are triggered by approved Change Requests; the change-request lifecycle determines when recomputation occurs.
- [[concept-metadata-driven-extensibility]] — the completion score schema (which fields are required, how sections are weighted) is metadata-driven and configurable per register without code changes.
- [[concept-registry-vs-register]] — completion scores are scoped to a Register; different Registers within the same Registry instance can have different completion score configurations.
