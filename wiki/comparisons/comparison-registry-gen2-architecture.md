---
title: Registry Gen 2 Platform Architecture
type: comparison
slug: comparison-registry-gen2-architecture
sources:
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
related:
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-standards
  - comparison-registry-domain-implementations
  - concept-registry-data-ingestion-pipeline
  - concept-json-schema-driven-forms
  - concept-registry-extension-pattern
tags:
  - registry
  - gen2
  - architecture
  - comparison
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Purpose

This comparison answers: what are the constituent repositories of the OpenG2P Registry Gen 2 platform, what role does each play, and how do they fit together into a coherent deployable system?

## Cluster

- [[entity-openg2p-registry-gen2-deployment]] — Helm chart repository (`openg2p-registry`) that packages all six Gen 2 workloads into a single installable chart, the canonical deployment surface for the platform.
- [[entity-openg2p-registry-gen2-apis]] — Python monorepo containing three FastAPI service packages: Staff Portal API (full admin surface), Partner API (external partner ingestion and DCI search), and Beneficiary Portal API (self-service for registrants).
- [[entity-openg2p-registry-gen2-core]] — The multi-stage asynchronous ingestion engine: receives partner payloads at an HTTP entry point, validates signatures, classifies and enriches data, transforms via per-register templates, and forwards to the Changerequest Controller for persistence.
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat scheduler and Celery Worker processes that execute the two asynchronous pipeline stages defined by gen2-core.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 web application providing the browser-based staff interface for searching, viewing, and managing registrant records.
- [[entity-openg2p-registry-gen2-ui-widgets]] — TypeScript React library (`@openg2p/registry-widgets`) that renders dynamic forms from JSON UI schema configurations; consumed by the Staff Portal UI.
- [[entity-openg2p-registry-gen2-standards]] — Template repository of Jinja payload templates defining standard message shapes for Registry Gen 2 integrations; consumed during Stage 2 of the ingestion pipeline.

## How they fit together

**Deployment axis.** [[entity-openg2p-registry-gen2-deployment]] is the single installation unit. Its `openg2p-registry` Helm chart renders six Kubernetes workloads — Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, and Celery Worker — together with optional sub-charts for PostgreSQL initialisation, Redis, the OpenG2P ID Generator, and Keycloak realm/client setup. Domain-specific registries (Farmer Registry, NSR) depend on this chart as their base and override only images and ID-type configuration; see [[comparison-registry-domain-implementations]].

**Ingestion data flow.** External partner systems POST structured data to the **Partner API** (one of the three packages in [[entity-openg2p-registry-gen2-apis]]). The Partner API validates the request, identifies the partner and data model via `IncomingModelSignaturePatterns`, writes to `IncomingRawData` / `IncomingRawDataPayload`, and returns synchronously. From there the pipeline is asynchronous:

1. The **Celery Beat scheduler** ([[entity-openg2p-registry-gen2-celery]]) polls `IncomingRawData` for PENDING records and emits Stage 1 task IDs.
2. The **Celery Worker** executes Stage 1: classifies the payload using `IncomingModelSemanticPatterns`, optionally enriches it using `IncomingPayloadEnricher`, and writes to `IncomingClassifiedData`.
3. The Beat scheduler polls `IncomingClassifiedData` for PENDING records and emits Stage 2 task IDs.
4. The Worker executes Stage 2: transforms the classified payload using an `IncomingTemplate` (drawn from [[entity-openg2p-registry-gen2-standards]]) and calls the Changerequest Controller to persist the result.

The full ingestion concept is detailed in [[concept-registry-data-ingestion-pipeline]].

**Staff surface.** Registry operators interact via the **Staff Portal UI** ([[entity-openg2p-registry-gen2-staff-portal-ui]]), a Next.js application that calls the **Staff Portal API** ([[entity-openg2p-registry-gen2-apis]]). The Staff Portal API exposes endpoints for register configuration, data models, ingestion configuration, ingestion data inspection, change requests, completion scoring, and documents. Forms within the Staff Portal UI are rendered by the **UI Widgets library** ([[entity-openg2p-registry-gen2-ui-widgets]]), which interprets JSON `SectionConfig`/`PanelConfig`/`WidgetConfig` schemas served by the API layer; see [[concept-json-schema-driven-forms]].

**Self-service surface.** The **Beneficiary Portal API** package (in [[entity-openg2p-registry-gen2-apis]]) exposes a self-service path for registered individuals to query their own register entries. It is deployed by the base chart but disabled by default in all known domain implementations.

**Payload standards.** [[entity-openg2p-registry-gen2-standards]] supplies Jinja templates that define conformant payload shapes for Gen 2 integrations. These templates are consumed during Stage 2 pipeline transformation and by any external partner tooling that must produce Gen-2-compatible payloads.

## Distinctions

| Repo | Layer | Has HTTP surface | Owns persistent state | Deployable artefact |
|---|---|---|---|---|
| gen2-deployment | Infrastructure / packaging | No | No | Helm chart only |
| gen2-apis | HTTP API tier | Yes | Indirect (shared DB) | Three service containers |
| gen2-core | Ingestion engine | Yes (entry point) | Yes (pipeline tables) | Embedded in Partner API + Workers |
| gen2-celery | Async execution | No | No | Beat + Worker containers |
| gen2-staff-portal-ui | Frontend | No (consumer only) | No (client-side Redux) | Next.js server container |
| gen2-ui-widgets | UI library | No | No | npm package only |
| gen2-standards | Payload templates | No | No | Library / vendored templates |

**gen2-deployment** is the only repo with no application logic; it only packages and wires the others.

**gen2-ui-widgets** and **gen2-standards** are library artefacts, not independently deployable services.

**gen2-core** is the sole owner of ingestion pipeline state (`IncomingRawData`, `IncomingClassifiedData`, and associated tables); the Partner API in gen2-apis acts as the synchronous HTTP entry point that hands off to gen2-core's pipeline.

**gen2-celery** owns no data; it executes the pipeline stages defined in gen2-core.

## Open questions

- **Changerequest Controller Service**: gen2-core's Stage 2 calls a "Changerequest Controller Service" for final persistence. It is not clear from available sources whether this is a separate microservice, a library module inside gen2-apis, or an endpoint on the Staff Portal API.
- **gen2-core vs Partner API image**: The deployment chart lists a separate "Partner API" workload with a configurable image. It is not confirmed from available sources whether gen2-core's code is bundled into the Partner API image or constitutes a separate process.
- **gen2-celery sparseness**: The gen2-celery repository's structural snapshot contains only a one-line README. Task signatures, broker configuration, and precise relationship to gen2-core pipeline stages cannot be confirmed.
- **gen2-standards template content**: Only README and LICENSE were extracted from gen2-standards. The Jinja templates constituting the repository's primary artefact are unknown from available sources.
