---
title: Celery Performance Benchmarks — Registry
type: source
slug: source-gitbook-products-registry-registry-performance-benchmarks-celery-readme
sources:
  - gitbook/products/registry/registry/performance-benchmarks/celery/README.md
related: []
tags:
  - performance
  - celery
  - benchmarks
  - registry
  - worker
  - ingest
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_hash: 0fe69708eb9915339bfc5cd76e03b9c35b07327a089924c72814101fca7edae9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/celery
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/celery/README.md` — the index page for the Celery performance-testing section under Registry.

## Summary

This page is a navigation hub for the Celery beat + worker performance-testing effort covering Registry's backlog-drain pipelines: partner ingest, outgest, intake ingest, functional ID, scores, and import file. It points to four sub-documents: a test-scenarios page (objectives, scope, backlog-size × worker-pod model, producer/worker definitions, and runbook), a raw report (verbatim per-minute pending/in_progress/done counts), a final report (per-scenario interpretation including beat parameters, Tasks-vs-Time measurements, pod CPU/memory, and bottleneck findings), and a condensed final-report summary (methodology, data seeding, test environment, and headline results).

## Key claims

- Performance testing covers six Celery pipeline types: partner ingest, outgest, intake ingest, functional ID, scores, and import file.
- The test model is parameterised along two dimensions: backlog size and number of worker pods.
- The raw report contains verbatim per-minute metrics (`pending`, `in_progress`, `done`) with no interpretation added.
- The final report provides bottleneck findings derived from the raw data, including pod CPU and memory observations.
- A condensed final-report summary exists separately from the full final report.

## Terminology introduced

- **Celery beat** — the scheduler component driving periodic task dispatch in the Registry Celery setup.
- **Backlog-drain pipeline** — a Celery-based processing pipeline that works down an accumulated queue of items.
- **Backlog-size × worker-pod model** — the two-dimensional parameterisation used to structure test scenarios (queue depth vs. parallelism).

## Cross-references

- Registry (product)
- Celery beat and worker infrastructure
- Partner ingest pipeline
- Outgest pipeline
- Intake ingest pipeline
- Functional ID pipeline
- Scores pipeline
- Import file pipeline

## Notes for synthesis

This README is purely structural — it carries no data itself, only headings and links to child pages (`test-scenarios.md`, `raw-report.md`, `final-report.md`, `final-report-summary.md`). Confidence is set to medium because the claims about what the sub-pages contain are drawn from their descriptions in this index, not from reading the sub-pages directly. Any entity or concept page citing specific benchmark numbers should derive from the final-report or raw-report sub-pages, not this one.
