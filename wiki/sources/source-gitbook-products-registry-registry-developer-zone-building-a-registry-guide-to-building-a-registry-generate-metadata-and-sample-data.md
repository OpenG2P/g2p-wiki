---
title: Generate Metadata and Sample Data — Registry Developer Guide
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-generate-metadata-and-sample-data
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/generate-metadata-and-sample-data.md
related: []
tags:
  - registry
  - metadata
  - db-seed
  - templates
  - minio
  - developer-guide
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: deb3a25eb3c488bc5fb51587c670eef3e42cda747b44110b947b2da9153342cb
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/generate-metadata-and-sample-data
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/generate-metadata-and-sample-data.md` — part of the Registry developer zone, "Guide to building a registry" series.

## Summary

This page explains how to author and load the seed SQL files that configure an OpenG2P Registry instance: catalog definitions, staff portal layout, intake forms, partner routing rules, and Jinja template registrations. Metadata SQL is executed by the `db-seed` Kubernetes Job in sorted full-path order across the `meta_data/` directory tree. The same Job can optionally upload flat `.j2` Jinja templates to MinIO and load sample data rows, controlled by Helm values `dbSeed.loadTemplates` and `dbSeed.loadSampleData`. A strict authoring sequence (register definitions → sections → schemas → junctions → score definitions → document registry → routing rules → configurations) is required because later SQL files reference stable UUIDs frozen in earlier ones. A critical alignment invariant holds between SQL registry rows, physical template filenames, and MinIO object keys.

## Key claims

- The `db-seed` Job runs all `meta_data/**/*.sql` in **sorted full path order**; prefix folder names to enforce explicit sequencing.
- `register_id` UUIDs must be frozen before authoring any downstream SQL (sections, schemas, widget paths) because they are embedded everywhere and cannot be changed after the fact.
- `register_mnemonic` must be PascalCase and match the Python class suffix exactly.
- Widget data paths in `section_ui_schema` use register UUIDs, never mnemonics (e.g., `{register_id_uuid}.first_name`).
- Intake forms reuse the same section rows as staff portal tabs; they are wired through `g2p_intake_form_ui_tab_sections`; pipeline-only forms set `used_only_in_ingestion_pipeline = TRUE`.
- Template seeding is now automated: flat `.j2` files placed directly under `templates/` in the extension are copied by the db-seed Dockerfile and uploaded to MinIO by the Job — no separate manual upload step is needed.
- `document_store_id` in `g2p_registry_documents` must exactly match the physical `.j2` filename; the upload script uses the filename as the MinIO object key.
- `db-seed` uses `psql -v ON_ERROR_STOP=0` — a failed SQL script logs but does not abort the Job; logs must be reviewed after install.
- Base chart defaults are `dbSeed.loadSampleData: true` and `dbSeed.loadTemplates: true` (demo-friendly); production installs should set both to `false`.
- Sample data folders support a `load_order.txt` file to enforce FK-safe ordering when `LOAD_SAMPLE_DATA=true`.

## Terminology introduced

- **db-seed Job** — Kubernetes post-install hook Job that runs metadata SQL, optional sample data SQL, and optional MinIO template upload.
- **`meta_data/`** — directory tree of seed SQL files (register definitions, sections, schemas, documents, routing rules, configurations).
- **`sample_data/`** — sibling directory (not under `meta_data/`) of optional demo row SQL files.
- **`templates/`** — flat directory of `.j2` Jinja2 template files; must contain only top-level files (no subdirectories) for db-seed to pick them up.
- **`register_mnemonic`** — PascalCase short name for a register; must match the Python class suffix exactly.
- **`register_id`** — stable UUID that anchors a register definition; embedded in all downstream SQL and widget paths.
- **`g2p_register_definitions`** — the anchor table; rows here drive branching logic for history handling, score compute, etc.
- **`g2p_register_schemas`** — holds three JSON blobs per register: dedup weights, search result columns, filter panel config.
- **`g2p_register_sections`** — carries `section_ui_schema` (large JSON) plus workflow flags (primary section, list mode, auto-approve, verification counts).
- **`g2p_registry_documents`** — SQL registry of Jinja templates; each row maps a stable UUID to a filename used as the MinIO object key.
- **`dbSeed.loadSampleData`** / **`LOAD_SAMPLE_DATA`** — Helm value / env var to enable sample data loading.
- **`dbSeed.loadTemplates`** / **`LOAD_TEMPLATES`** — Helm value / env var to enable automated MinIO template upload.

## Cross-references

- Registry Gen2 core platform (staff portal, partner API, ingestion pipeline, outgestion pipeline)
- MinIO object storage (template bucket)
- Helm chart for registry variants (`global.minioHost`, `global.templateBucketName`)
- G2PRegisterDefinition ORM model
- G2PRegisterSchema ORM model
- G2PRegisterSection ORM model
- Register metadata index (cross-reference within GitBook developer zone)
- Metadata folder reference (cross-reference within GitBook developer zone)
- Section UI schema specification (cross-reference within GitBook developer zone)
- `migrate_database()` function in registry Python package (must enumerate all mnemonics)

## Notes for synthesis

- The authoring-sequence table (steps 1–8) is a hard dependency graph, not advisory ordering — entity synthesis should capture this as a lifecycle constraint on the db-seed flow.
- The `ON_ERROR_STOP=0` behaviour of db-seed is a latent operational risk: silent SQL failures during install require active log review and are not surfaced as Job failures.
- The claim that widget paths use UUIDs rather than mnemonics is non-obvious and worth surfacing prominently in any entity page covering sections/schemas.
- The source is silent on how template UUIDs are generated or enforced for stability across re-installs — this is a gap worth tracking.
- "Six-class Python set" mentioned in the alignment checklist is unexplained in this source; the entity synthesis pass should locate the corresponding code reference.
