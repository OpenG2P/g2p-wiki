---
title: OpenG2P Registry Gen2 Standards
type: entity
slug: entity-openg2p-registry-gen2-standards
commit_sha: 61df448e32ee2d63f8b16fd3fcaefd135ffce90e
sources:
  - raw/repos/openg2p-registry-gen2-standards/README.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
tags:
  - registry
  - gen2
  - standards
  - jinja
  - templates
  - interoperability
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-standards/blob/61df448e32ee2d63f8b16fd3fcaefd135ffce90e/README.md
---
## Purpose

`openg2p-registry-gen2-standards` is a template library that holds Jinja payload templates for the Registry Gen2 stack. Its role is to centralise the formatting rules that map internal Registry data structures to standardised wire payloads — enabling Gen2 services to speak interoperability standards (such as G2P Connect or DCI protocols) without embedding format logic inside each service. Separating templates into a dedicated repo allows them to be versioned and consumed independently across the Gen2 component family.

Sources for this repository are sparse (README contains one line of description); the characterisation above is drawn from the repository description ("Templates for Payloads based on standards") and the primary language (Jinja). Confidence is `low` — this page should be revisited once structural files (template directory, package metadata, consuming services) are ingested.

## Public surface

This repository is a template library, not a service. It exposes no HTTP endpoints, events, or commands directly. The public surface is the set of Jinja template files that other Gen2 services import or render at runtime. No OpenAPI spec, proto file, or controller index was present in the ingested sources.

## Data model

Not applicable. This repository owns no data store. It produces rendered payload strings from templates; it does not persist state.

## Rationale

Extracting payload templates into a standalone repo rather than embedding them in `openg2p-registry-gen2-core` or `openg2p-registry-gen2-apis` makes the standards layer independently versioned and auditable. This is a common pattern when payload formats are governed by an external specification body (such as G2P Connect or DCI) that evolves on its own release cadence — decoupling format churn from application logic churn. Sources are silent on the explicit design rationale; this is inferred from the polyrepo split visible across the Gen2 family.

## State and lifecycle

Not applicable — template files carry no runtime state.

## Dependencies

- **Jinja2** — the templating engine (primary language of the repository).
- Consumed by Gen2 services — exact consumers not determinable from available sources; likely `openg2p-registry-gen2-apis` and/or `openg2p-registry-gen2-core` at payload serialisation boundaries.

## Cross-layer flows

Sources do not yet document specific flows. As flow pages for the Registry Gen2 stack are written, this repository's templates will appear at the serialisation step of any flow that emits a standardised payload to an external system.

## Deployment shape

Not a standalone service. Templates are likely packaged and installed into Gen2 service images at build time, or mounted as a shared volume. No Dockerfile, Helm chart, or docker-compose file was present in the ingested sources.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-standards/README.md` — only available source; one line of description.
- Template directory structure (not yet ingested) — would reveal the standards covered (G2P Connect, DCI, SPAR, etc.) and the payload types templated.
- Consuming service import references in `openg2p-registry-gen2-apis` and `openg2p-registry-gen2-core` — would confirm how templates are loaded and rendered.
