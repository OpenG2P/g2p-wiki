---
title: Step-by-Step Guide to Building a Registry
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry.md
related:
  - entity-id-generator
  - entity-openg2p-deployment
tags:
  - registry
  - developer-guide
  - build
  - scaffolding
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 0e88c190723c6adf7dbb2b8434c0cd38f02845bcc1664ebcaea741ead4e305c4
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry.md` — the top-level index for the developer guide to building a new domain registry.

## Summary

This source is an ordered, eight-step guide for developers building a new domain registry on the OpenG2P Registry Gen2 platform. It walks from upfront domain planning through scaffolding, Python package configuration, model/schema/service implementation, metadata and sample data authoring, Docker image builds, Helm chart construction, and a post-install workflow. Each step links to a dedicated sub-page with detailed instructions, and a reference-implementations page is called out as a working example.

## Key claims

- Registries are built by following a prescribed sequence of eight steps; the order matters ("follow these chapters in order").
- The planning step requires mapping registers using REGISTER, TABLE, and CORE_TABLE types, choosing PascalCase mnemonics, and deciding on mixins, functional IDs, deduplication, ingestion, and scoring before writing any code.
- The repository scaffold uses a `{variant}-extension/` directory, a `docker/` directory, a `helm/openg2p-{variant}/` chart directory, and path-scoped GitHub workflow files; reference implementations are the canonical shape to follow.
- The extensions package is wired by configuring `pyproject.toml` with the `openg2p_registry_extensions` alias and an `app.py` that handles core init, factory, and migrations; optional additions include config, ID generator, enrichers, and scores.
- Each mnemonic has a class set: live ORM, history ORM, intake ORM, matching Pydantic schemas, and domain services with validation and display hooks.
- Metadata is authored as SQL files under `meta_data/` covering definitions, section UI JSON, tabs, intake forms, and lookup tables; Jinja templates are uploaded to MinIO; sample data lives under `sample_data/register_data/`.
- Docker images are domain-branded via service spec files that bundle the extension with pinned versions of the platform packages (API, partner, Celery, UI, db-seed).
- The Helm chart wraps the base `openg2p-registry` chart and adds image repositories, `idTypes`, optional Rancher `questions.yaml`, and a sample-data toggle.
- Reference implementations exist as working examples for the full build process.

## Terminology introduced

- **REGISTER / TABLE / CORE_TABLE** — register type taxonomy used during domain planning to classify data structures.
- **PascalCase mnemonic** — the naming convention for each register/table, used as the basis for class and schema names.
- **Mixin** — a composable behaviour unit selected at planning time to add capabilities to register models.
- **Functional ID** — an identifier scheme chosen at planning time, distinct from internal primary keys.
- **`{variant}-extension/`** — the directory inside a domain repo holding the Python extension package for that registry variant.
- **`openg2p_registry_extensions`** — the canonical Python package alias wired in `pyproject.toml` for all domain extensions.
- **Service spec file** — a file used during Docker image builds to specify which extension and platform packages are bundled.
- **`meta_data/`** — directory holding SQL files that define UI metadata (sections, tabs, intake forms, lookups) for a registry.
- **`sample_data/register_data/`** — directory holding sample data loaded in development environments.
- **Post-install workflow** — a step performed after Helm chart deployment; sub-page content was absent in this source.

## Cross-references

- Registry Gen2 platform (API, partner, Celery, UI, db-seed packages)
- Base `openg2p-registry` Helm chart
- MinIO (object storage for Jinja templates)
- Rancher (`questions.yaml` support in Helm charts)
- Reference implementations sub-page

## Notes for synthesis

- The "Post Install workflow" step (step 8) has no body text in this source — the sub-page content was not included. Any synthesis of the full build lifecycle should flag this gap and consult `guide-to-building-a-registry/post-install-workflow.md` directly.
- This page is an index/table-of-contents; detailed claims live in the linked sub-pages, which are separate raw sources. Confidence is high for the structure and step sequence; details within each step should be verified against the sub-page sources.
