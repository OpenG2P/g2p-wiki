---
title: Organization of Registry Codebase
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-organization-of-codebase
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/organization-of-codebase.md
related: []
tags:
  - registry
  - codebase
  - architecture
  - repositories
  - deployment
  - celery
  - docker
  - helm
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 1a87f31bdbd3a8fcd53445dd5d992d1314c23fe771db889ed8de2690fb44b707
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/organization-of-codebase.md`, part of the OpenG2P Registry developer documentation.

## Summary

This source describes the repository and runtime structure of the OpenG2P Registry platform. The platform is composed of five deployable Docker runtimes drawn from three repositories: a ReactJS Staff Portal UI, four API runtimes (staff portal, beneficiary portal, agency portal, partner), and two Celery runtimes (beat producer and workers). A shared core library (`openg2p-registry-core`) contains ORM models and business logic and is packaged inside each runtime rather than deployed separately. Supporting repositories handle domain extensions, data-sharing standards templates, Docker build scripts, and Helm chart deployment. Three external services are required: an IAM service (Keycloak-backed), an ID Generator service, and a Master Data service.

## Key claims

- The Registry platform has five deployable runtimes: Staff Portal API, Partner API, Celery Beat Producer, Celery Workers, and Staff Portal UI.
- Staff Portal API and Partner API both originate from `openg2p-registry-apis`; they are distinct runtimes packaged as separate Docker images.
- `openg2p-registry-apis` actually exposes four runtimes: staff portal API, beneficiary portal API, agency portal API, and partner API.
- The Celery Beat Producer **must run as exactly one instance (POD)** to avoid duplicate task pickup; it uses Postgres tables as queues with a status column (e.g., `xyz_status = "PENDING"`) as selection criteria.
- Celery Workers can be scaled horizontally (multiple PODs, each configured to run N workers) to handle higher volumes.
- `openg2p-registry-core` is a library, not a runtime; it is embedded inside each runtime and does not require separate installation.
- `openg2p-registry-extensions` contains domain extensions (ORM models, schemas, custom business logic, DB scripts for UI JSON schemas) as reference implementations; Python code is packaged as libraries and DB scripts must be executed separately.
- `openg2p-registry-standards` holds JSON transformation templates for data-sharing standards; DCI is currently supported.
- `openg2p-registry-docker` holds all Docker build scripts for API and Celery runtimes.
- `openg2p-registry-deployment` holds the Helm chart that bundles all runtimes plus dependencies (MinIO, Postgres, Keycloak, MOSIP KeyManager).
- The Staff Portal UI is also accessible through the common `openg2p-staff-portal-ui` shared by PBMS, Registry, Bridge, and SPAR.
- Individual runtime versions are specified in the Helm chart values.

## Terminology introduced

- **Celery Beat Producer** — the periodic task scheduler runtime that reads queues and emits tasks to workers; must run as a single instance.
- **Celery Workers** — async task processor runtimes that handle ingestion, outgestion, deduplication, and computation.
- **openg2p-registry-core** — the shared library containing ORM models, Pydantic schemas, and core business logic; embedded in all runtimes.
- **openg2p-registry-extensions** — domain extension repository containing reference implementation models and DB scripts for specific functional domains.
- **openg2p-registry-standards** — repository of JSON transformation templates for data-sharing standards (currently DCI).
- **Deployment Package** — `openg2p-registry-deployment`, the Helm chart bundling all Registry runtimes and dependencies.
- **Register Metadata** — per-Register configuration that controls whether the ID Generator service is used.

## Cross-references

- OpenG2P Registry Staff Portal (openg2p-registry-staff-portal-ui)
- Common staff portal shared across PBMS, Registry, Bridge, and SPAR (openg2p-staff-portal-ui)
- IAM Service / Identity and Access Management (Keycloak, OIDC/OAuth)
- ID Generator Service (platform service for functional ID generation)
- Master Data Service (partner and geo lookup)
- MOSIP KeyManager (dependency in Helm deployment)
- DCI (Digital Convergence Initiative) data-sharing standard
- Registry Helm Chart 4.x (deployment documentation)

## Notes for synthesis

- The "Deployable runtimes" table lists five runtimes but the `openg2p-registry-apis` repository section describes four API runtimes (adding beneficiary portal and agency portal APIs not shown in the top table). Entity pages should reflect all four API runtimes.
- The source references a diagram image (`Registry-Code-Organization.jpg`) that is not available in text form; any visual architectural relationships are not captured here.
- The base registry is described as "devoid of any functional domain" — domain specifics come entirely from `openg2p-registry-extensions`. This is an important architectural constraint for entity synthesis.
