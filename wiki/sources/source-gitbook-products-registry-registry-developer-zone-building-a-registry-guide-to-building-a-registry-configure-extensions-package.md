---
title: Configure Extensions Package — Registry Developer Guide
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-configure-extensions-package
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/configure-extensions-package.md
related:
  - entity-id-generator
tags:
  - registry
  - extensions
  - developer-guide
  - python
  - celery
  - hatch
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 1b237d1be73b09d6974692f6c57c43ead7348d9c9ff855ef9a3c20a2ff350043
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/configure-extensions-package
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/configure-extensions-package.md`, part of the OpenG2P Registry builder guide series.

## Summary

This page specifies how to package a Registry variant extension as an installable Python wheel using Hatch, and how the three runtimes (Staff Portal API, Partner API, Celery worker) consume that package. Extensions are always imported under the fixed alias `openg2p_registry_extensions` regardless of source folder name, enforced by a Hatch build-time source remap in `pyproject.toml`. The `app.py` Initializer must eagerly init the domain factory and high-traffic root services; every live, history, and intake ORM class for all mnemonics must be listed in `migrate_database()`. Celery workers never invoke the extension's full Initializer — they import the domain factory and MinIO helpers directly via importlib at task time. Optional extension points (ID generator, score compute, enricher, Jinja templates) are resolved by naming convention through core factories and require no explicit registration in `app.py`.

## Key claims

- The Hatch source map `"src/openg2p_registry_{variant}_extension" = "openg2p_registry_extensions"` causes every extension to be importable as `openg2p_registry_extensions` at runtime, regardless of source folder name.
- Platform packages (core, APIs, Celery, IAM) belong in Docker spec files, not in the extension's own dependencies — except shared libs needed for local editable installs.
- `Settings.get_config()` in `app.py` must execute before any other imports to avoid config ordering errors.
- Every live ORM class, every history ORM class, and every intake ORM class for every mnemonic in the registry must appear explicitly in `migrate_database()`; Celery never runs this path.
- The domain factory resolves services by constructing the class name `G2PRegisterDomainService{mnemonic}` via importlib; on a miss it logs a warning and returns `None`, which causes change-request validation to fail.
- Staff Portal API and Partner API both run the full extension `Initializer.initialize()` and `migrate_database()` chain; Celery worker does neither.
- Celery imports `G2PRegisterDomainFactory` directly and initializes `MinioClient` + `TemplateHelper` for pipeline rendering, bypassing `Initializer`.
- Score compute and enricher classes need exports in the package `__init__.py` but no `app.py` registration — core factories resolve them by naming convention (`score_type` metadata → class suffix; `raw_payload_enricher_class` SQL field → class name).
- Jinja template files under `templates/` are copied into a db-seed image and are not imported by Python at runtime.
- To verify the extension locally: `pip install -e .` then `import openg2p_registry_extensions as e; print(e.__variant__)`.

## Terminology introduced

- **`openg2p_registry_extensions`** — the fixed import alias all Registry extensions must expose, regardless of source folder name; enforced by the Hatch source remap.
- **`__variant__`** — a string attribute in the extension's `__init__.py` that identifies which registry variant the wheel implements.
- **`G2PRegisterDomainFactory`** — the core factory that resolves domain service classes by mnemonic at runtime via importlib.
- **`G2PRegisterDomainService{Mnemonic}`** — naming convention for domain service classes; suffix is the PascalCase mnemonic.
- **Eager-init** — pattern of calling `ServiceClass()` directly in `Initializer.initialize()` to pre-warm high-traffic root services before any request arrives; all other services resolve lazily through the factory.
- **`migrate_database()`** — method on the extension `Initializer` that runs async ORM `create_migrate()` calls for every live, history, and intake table; called only by API runtimes, never by Celery.
- **`raw_payload_enricher_class`** — SQL field in the semantic pattern configuration that determines which enricher class is invoked by name during ingestion pipeline execution.

## Cross-references

- openg2p-registry-gen2 core (Initializer, CoreInitializer, G2PRegisterDomainFactory)
- openg2p-registry-gen2 Staff Portal API
- openg2p-registry-gen2 Partner API
- openg2p-registry-gen2 Celery worker
- openg2p-fastapi-common (BaseInitializer)
- Hatch build system (Python packaging)
- MinIO (object storage, referenced via MinioClient in Celery context)
- Helm chart (idTypes configuration aligns with G2PIdGeneratorFactory keys)
- db-seed image (receives Jinja templates from the extension's `templates/` folder)

## Notes for synthesis

- The table distinguishing Staff Portal API, Partner API, and Celery worker runtime behaviours is a key cross-cutting fact for entity pages on those three components — each has a meaningfully different relationship to the extension's Initializer.
- The "domain factory returns None on miss → change-request validation silently fails" behaviour is an operational gotcha worth surfacing in any entity page covering change requests or domain validation.
- This page is step-by-step builder guidance (part of a numbered series); it assumes the reader has already set up the ORM models and mnemonic files from earlier steps in the guide. The synthesis pass should treat claims here as accurate for the pattern, not as an exhaustive description of any single deployed registry.
- Platform dependency management rule (Docker spec files, not extension deps) may conflict with what developers expect from standard Python packaging — worth flagging in a concept page on registry extension architecture.
