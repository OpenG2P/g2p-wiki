---
title: Registry Extensions — Concepts Overview (README)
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
  - architecture
  - developer
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 30b210b05245f85ed01d29dc92e394ac1afbcf8f9b418bcc5ef7bad93c82a81f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/README.md`, serving as the index and orientation page for the Registry Extensions concept section.

## Summary

This page is the entry point for developers building registry extensions. It maps seven sub-documents covering the full extension surface: the platform and extension model, register types and metadata, the extension contract (required Python classes), the section UI schema, ingestion and outgestion pipelines, Celery background jobs, and the domain service implementer contract. A Mermaid diagram ties these together: domain registers are expressed as both SQL metadata files and Python extension code, packaged into Docker images, delivered via a Helm wrapper, and run as a live registry where metadata drives the staff portal UI and Python drives Celery workers.

## Key claims

- The registry platform separates two concerns: **metadata** (SQL in `meta_data/` folders) defines what the UI shows and how external messages map to registers; **Python** (the extension) defines columns, validation, and side effects the metadata layer cannot express.
- There are seven distinct sub-topics an extension author must understand: platform/extension model, registers and metadata, extension contract, section UI schema, ingestion/outgestion, background jobs, and domain services.
- The `G2PRegisterDomainService{Mnemonic}` naming convention is the implementer contract for domain services, covering search text, validation, and lifecycle hooks.
- Deployment follows a Plan → Python extension + SQL metadata → Docker images → Helm wrapper → running registry pipeline with no platform fork required.
- Register-metadata SQL is aligned across 10 `G2P*` pages in `meta_data/register-metadata/`.
- Non-register-metadata SQL folders are separately documented in a "Metadata folder reference."

## Terminology introduced

- **Registry extension** — a deployable unit (Python + SQL + Docker + Helm) that adds a domain-specific register to the platform without forking the core.
- **Register** — a typed data store within the registry; register types and hierarchy are defined via SQL metadata.
- **register-metadata** — SQL tables in `meta_data/register-metadata/` that drive the staff portal UI and ingestion routing.
- **section UI schema** (`section_ui_schema`) — JSON authored by the extension that defines panels, widgets, and data paths for the staff portal.
- **enrichers** — Python classes called during the ingestion pipeline to augment incoming data before storage.
- **score compute** — extension-provided logic for computing a completion or eligibility score on a registrant record.
- **ID generator** — extension-provided class responsible for generating domain-specific identifiers.
- **G2PRegisterDomainService{Mnemonic}** — naming convention for the domain service class an extension must implement.
- **outgestion** — the pipeline for exporting or transforming registry data outward (counterpart to ingestion).
- **Jinja templates** — used within ingestion/outgestion rules for field mapping.

## Cross-references

- OpenG2P Registry platform (core vs extension split)
- Staff portal UI (driven by `section_ui_schema` and register-metadata)
- Celery workers (beat vs worker distinction for background jobs)
- Helm charts for registry extension deployment
- Docker images packaging both Python and SQL artefacts

## Notes for synthesis

- This is an index page only; the substantive detail lives in the seven linked sub-documents. The entity or concept page for registry extensions should draw on those sub-documents, not primarily this README.
- The Mermaid diagram is the clearest single statement of the overall architecture and is worth preserving as a pointer in any entity page covering the extension model.
- The phrase "without forking the platform" is a meaningful design claim — extensions are delivered as wrappers, not patches.
