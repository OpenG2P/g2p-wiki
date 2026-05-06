---
title: Registry Codebase Organization
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-organization-of-codebase
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/organization-of-codebase.md
related:
  - concept-functional-id-generation
tags:
  - registry
  - codebase
  - architecture
  - deployment
  - repositories
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 1a87f31bdbd3a8fcd53445dd5d992d1314c23fe771db889ed8de2690fb44b707
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/organization-of-codebase
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/organization-of-codebase.md`, part of the OpenG2P Registry developer documentation.

## Summary

This document describes the repository structure and deployable runtimes of the OpenG2P Registry platform. The platform is composed of five deployable Docker-image runtimes spanning three repositories: `openg2p-registry-apis`, `openg2p-registry-celery`, and `openg2p-registry-staff-portal-ui`. Two additional repository types exist as libraries rather than runtimes: `openg2p-registry-core` (core ORM, schemas, and business logic) and `openg2p-registry-extensions` (domain-specific reference implementations). Supporting repositories handle Docker image creation (`openg2p-registry-docker`), data-standard transformation templates (`openg2p-registry-standards`), and Helm-chart deployment packaging (`openg2p-registry-deployment`). Three external services are required: an IAM service, an ID Generator service, and a Master Data service.

## Key claims

- The Registry platform has five deployable runtimes: Staff Portal API, Partner API, Celery Beat Producer, Celery Workers, and Staff Portal UI.
- `openg2p-registry-apis` hosts four API runtimes: staff-portal-api, beneficiary-portal-api, agency-portal-api, and partner-api.
- The Celery Beat Producer **must run as exactly one instance (POD)** to prevent duplicate task pickup; it uses Postgres tables as queues with a status column as selection criteria.
- Celery Workers are horizontally scalable and should be scaled up to handle higher volumes; each POD runs a configurable number of workers.
- `openg2p-registry-core` is packaged as a library (not a standalone runtime) and is embedded within each runtime rather than installed separately.
- `openg2p-registry-extensions` contains domain-specific ORM models, Pydantic schemas, custom business logic, and database scripts for UI JSON schemas; Python code is packaged as libraries and database scripts must be executed directly against the database.
- `openg2p-registry-standards` holds JSON transformation templates for data-sharing standards (currently DCI) used for outward sharing and incoming data feeds.
- `openg2p-registry-deployment` bundles all runtimes into a single Helm chart; individual runtime versions are specified in chart values.
- The Staff Portal UI is also accessible from within `openg2p-staff-portal-ui`, a common staff portal shared by PBMS, Registry, Bridge, and SPAR.
- The IAM service interfaces with OIDC/OAuth providers (Keycloak) and provides a shared token-validation library used across OpenG2P APIs.
- Functional ID generation per registrant is configurable via Register Metadata.

## Terminology introduced

- **Celery Beat Producer** — the periodic task scheduler runtime that reads queue tables and emits tasks to workers; singleton constraint is mandatory.
- **Celery Workers** — async task processing runtimes that handle ingestion, outgestion, deduplication, and computation.
- **openg2p-registry-core** — the shared library containing ORM models, Pydantic schemas, and core business logic; embedded in all runtimes.
- **openg2p-registry-extensions** — domain extension repository holding reference implementations for specific functional domains (not the base registry itself).
- **openg2p-registry-standards** — repository of JSON transformation templates for external data-sharing standards (DCI).
- **Deployment Package** — the `openg2p-registry-deployment` Helm chart that bundles all registry runtimes.

## Cross-references

- OpenG2P Registry Staff Portal
- OpenG2P Beneficiary Portal (Unified Beneficiary Portal UI)
- OpenG2P Agency App (Unified Agency App)
- IAM Service / Identity & Access Management (Keycloak-backed)
- ID Generator Service
- Master Data Service
- PBMS (Programme and Beneficiary Management System)
- SPAR
- Bridge
- MOSIP KeyManager
- DCI (Digital Convergence Initiative) data standards
- MinIO (object storage, referenced in Helm deployment)
- Postgres (used as both primary database and Celery queue backend)

## Notes for synthesis

- The document lists four API runtimes in the `openg2p-registry-apis` repository (staff-portal-api, beneficiary-portal-api, agency-portal-api, partner-api), but the deployable runtimes table at the top mentions only two (Staff Portal API and Partner API). The beneficiary-portal-api and agency-portal-api runtimes are described in the repository detail section but absent from the top-level runtimes table — synthesis should flag this discrepancy when building an entity page.
- `openg2p-registry-extensions` is described as containing reference implementations; it is unclear whether production deployments are expected to use these directly or fork them.
- No version numbers or commit SHAs are present in this document; the deployment details cross-reference the Helm Chart 4.x page for specifics.
