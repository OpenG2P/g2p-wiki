---
title: Registry Extensions — Developer Zone Overview
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-extensions-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/README.md
related: []
tags:
  - registry
  - extensions
  - developer-zone
  - architecture
  - metadata
  - ingestion
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_hash: d9832c8ce66fb033f5e2efa7fef8067041418f38eedcbd9377c4c4f6a03f7a96
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/README.md` — the index page for the Registry Extensions section of the OpenG2P Registry developer zone.

## Summary

This page serves as a navigational index and conceptual overview for developers building registry extensions. It introduces the key sub-topics a developer must understand before writing extension code: the extensions contract (which classes and methods the platform expects), extension anatomy (folder structure and `meta_data/` conventions), register and register metadata (which tables drive which UI sections), widget reference for UI schema authoring, the ingestion and outgestion pipelines, the score computation framework, and activity register design. A Mermaid flowchart illustrates how the components fit together at build and runtime: domain registers are expressed as Python code and SQL metadata files, both of which feed into Docker images, which are delivered by a Helm wrapper to a running registry. Metadata drives the Staff Portal UI and ingestion rules processed by Celery workers; Python defines columns, validation, enrichers, and score computation logic.

## Key claims

- Understanding the registry architecture is a prerequisite for writing extension code.
- The platform loads extensions based on specific classes, methods, and names defined by an **Extensions Contract**.
- UI rendering is driven by metadata stored in `meta_data/` SQL files, specifically the `register-metadata` table.
- Ingestion and outgestion pipelines (async, Celery-based) interact with enrichers and score computation logic defined in Python.
- Extensions are packaged as Docker images and delivered to Kubernetes via Helm wrapper charts — no forking of the core platform is required.
- Metadata defines **what** the UI shows and **how** external messages map to registers; Python defines **columns**, **validation**, and **side effects** that metadata cannot express.

## Terminology introduced

- **Extensions Contract** — the specification of which Python classes, methods, and names the platform looks for in a registry extension.
- **meta_data/** — a folder within an extension containing SQL files that populate register and UI metadata tables.
- **register-metadata** — the table (populated via SQL metadata) that controls which sections and fields appear in the Staff Portal UI.
- **Outgestion pipeline** — the pipeline responsible for sending data out of the registry to partners (counterpart to the ingestion pipeline).
- **Score computation framework** — a pluggable mechanism for adding computed scores to registry records via extension code.
- **Activity register** — a specialised register type with its own extension contract and design pattern.
- **Helm wrapper** — a Helm chart that wraps extension Docker images for Kubernetes deployment without forking the core platform.

## Cross-references

- Extensions Contract sub-page (`extensions-contract.md`)
- Anatomy of an extension page (`anatomy-of-an-extension.md`)
- Register and Register Metadata (`registry-and-register-metadata/README.md`)
- Widget Reference (`design/ui-engineering-design/widget-reference.md`)
- Ingestion pipeline design (`design/ingestion-pipeline.md`)
- Outgestion pipeline design (`design/outgestion-pipeline.md`)
- Score computation framework (`design/score-computation-framework.md`)
- Activity Register Design (`design/activity-register.md`)
- OpenG2P Registry (Staff Portal)
- Celery (async task workers)
- Kubernetes / Helm

## Notes for synthesis

- This is an index/overview page; it does not contain implementation detail on its own. The substantive content lives in the linked sub-pages, none of which have been ingested here.
- The Mermaid diagram is the most informative artifact on this page — it establishes the dependency chain: Plan → Python + SQL → Docker → Helm → Running registry, with SQL feeding UI metadata and ingestion rules, and Python feeding enrichers and Celery workers.
- The page asserts that extensions do not require forking the platform, which is an important architectural claim worth surfacing in any entity page for the Registry.
- Confidence is `medium` because this is a navigation page; claims are structural and consistent internally, but cannot be verified against implementation without reading the linked sub-pages.
