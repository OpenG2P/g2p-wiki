---
title: Registry Extensions — Developer Zone README
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-extensions-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/README.md
related:
  - entity-id-generator
  - entity-openg2p-staff-portal-ui
  - entity-registry-platform
tags:
  - registry
  - extensions
  - developer-zone
  - architecture
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d41a5bc1bc72e943033a9c79ca4c993cc65daa5cfbb007391b49f83152247838
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-extensions/README.md` — the index page for the Registry Extensions section of the OpenG2P Registry developer zone.

## Summary

This page is a navigation index and high-level orientation for developers building a registry extension. It lists six sub-documents covering the platform and extension model, registers and metadata, the extension contract, UI section schemas, ingestion/outgestion pipelines, and background Celery jobs. A Mermaid flowchart illustrates the end-to-end build pipeline: domain registers are expressed as SQL metadata files and a Python extension, both packaged into Docker images, delivered via a Helm wrapper, and run as a live registry. The page articulates the division of labour between the metadata layer (driving UI and ingestion routing) and the Python layer (expressing columns, validation, and side effects that metadata cannot).

## Key claims

- The registry platform uses an extension model where core platform code is separated from domain-specific Python extensions.
- SQL metadata files (under `meta_data/`) drive the Staff Portal UI and ingestion rules; Python code handles columns, validation, and side effects that the metadata layer cannot express.
- The extension build pipeline is: Python extension + SQL metadata → Docker images → Helm wrapper → running registry.
- Six distinct documentation areas cover the full extension contract: platform model, register metadata, extension classes/factories, UI schema authoring, ingestion/outgestion pipelines, and Celery job interaction.
- Register-metadata SQL files are stored under `meta_data/register-metadata/` and have a dedicated index of ~10 G2P* pages.
- There is a separate reference for non-register-metadata SQL folders ("Metadata folder reference").
- Both API startup and Celery startup paths load extension code, described in the "Platform and extension model" sub-document.

## Terminology introduced

- **Registry extension** — domain-specific Python + SQL bundle that plugs into the core registry platform without forking it.
- **Platform and extension model** — the document describing how core vs extension code separates, covering API vs Celery startup, the import map, and end-to-end flows.
- **Register metadata** — SQL-defined configuration tables (`meta_data/register-metadata/`) that control what the Staff Portal UI renders and how ingestion messages map to registers.
- **Extension contract** — the set of required Python classes (factories, enrichers, score compute, ID generator) a domain extension must implement.
- **Section UI schema** — JSON configuration (`section_ui_schema`) authored per register section, defining panels, widgets, and data paths for the Staff Portal.
- **Ingestion / outgestion** — the partner pipeline that moves data into and out of registers, driven by enrichers and Jinja templates, supporting ADD/UPDATE operations.
- **Enrichers** — Python objects called by Celery workers during the ingestion pipeline to transform or augment incoming data.

## Cross-references

- Staff Portal (UI rendered from register metadata)
- Celery workers (execute enrichers and score compute from the extension)
- Helm charts (deliver the extension Docker images to Kubernetes)
- Docker images (packaging artefact for Python extension + SQL metadata)
- OpenG2P Registry Gen2 core platform

## Notes for synthesis

- This is an index page; the substantive detail lives in the six linked sub-documents, none of which are reproduced here. Synthesis of the extension model, register metadata schema, and ingestion pipeline should wait for those sub-pages to be ingested.
- The Mermaid diagram is the clearest single artefact showing how the build pipeline fits together — worth referencing in entity and comparison pages covering the registry extension system.
- The page asserts a clean metadata-vs-Python division of labour but does not define the boundary rule precisely; that detail is deferred to the "Extension contract" sub-document.
