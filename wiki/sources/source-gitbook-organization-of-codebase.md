---
title: Organization of Codebase (Registry)
type: source
slug: source-gitbook-organization-of-codebase
sources: [gitbook/products/registry/registry/developer-zone/organization-of-codebase.md]
related: []
tags: [registry, codebase, architecture, deployment, celery, repositories]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/organization-of-codebase.md`, part of the OpenG2P Registry developer-zone documentation.

## Summary

This source describes the repository structure and deployable runtime composition of the OpenG2P Registry platform. The Registry is split across eight repositories serving distinct roles: runtime APIs, asynchronous task processing, a ReactJS staff UI, a shared core library, domain extensions, data-sharing standard templates, Docker build scripts, and Helm deployment charts. Five deployable Docker-image runtimes are identified, with the Celery Beat Producer carrying a hard singleton constraint. Three external service dependencies — IAM, ID Generator, and Master Data — are called out explicitly. The entire platform is bundled into a single Helm chart from the `openg2p-registry-deployment` repository.

## Key claims

- The Registry platform has five deployable runtimes: Staff Portal API, Partner API, Celery Beat Producer, Celery Workers, and Staff Portal UI.
- Staff Portal API and Partner API both originate from the `openg2p-registry-apis` repository; that repository actually houses four API runtimes (staff-portal-api, beneficiary-portal-api, agency-portal-api, partner-api).
- The Celery Beat Producer must run as exactly one instance (POD) to prevent duplicate task pickup from queue tables.
- Celery Workers can and should be scaled horizontally (multiple PODs) to handle higher volumes.
- `openg2p-registry-core` is packaged as a library — not a separate runtime — embedded inside each runtime at build time; it holds ORM models, Pydantic schemas, and core business logic.
- `openg2p-registry-extensions` contains domain-specific extensions (ORM models, schemas, custom logic, UI JSON schema DB scripts) and is described as a set of reference implementations, given that the base registry is domain-agnostic.
- `openg2p-registry-standards` holds JSON transformation templates for outward and inward data sharing; DCI is the currently supported standard.
- `openg2p-registry-deployment` bundles all runtimes into a single Helm chart and includes dependent services (MinIO, Postgres, Keycloak, MOSIP KeyManager).
- The IAM Service provides OIDC/OAuth token issuance via Keycloak and a shared library for token validation across all OpenG2P APIs.
- The ID Generator Service generates unique Functional IDs for registrants; its usage is configurable per Register via Register Metadata.
- The Staff Portal UI is part of a shared `openg2p-staff-portal-ui` used by PBMS, Registry, Bridge, and SPAR.

## Terminology introduced

- **Celery Beat Producer** — the singleton periodic-task scheduler runtime that reads queue tables and emits tasks to workers.
- **Celery Workers** — horizontally scalable worker runtimes that process one asynchronous business task per worker.
- **Register Metadata** — per-Register configuration that governs behaviour such as ID Generator usage.
- **Functional ID** — the unique identifier generated for a registrant by the ID Generator Service.
- **openg2p-registry-core** — the shared library (not a runtime) containing ORM models, Pydantic schemas, and core business logic.
- **openg2p-registry-extensions** — repository of domain-specific extensions and reference implementations layered on the domain-agnostic base registry.
- **openg2p-registry-standards** — repository of JSON transformation templates for data-sharing standards (currently DCI).
- **DCI** — a data-sharing standard whose payload format OpenG2P Registry can transform to and from.

## Cross-references

- IAM Service (Identity & Access Management) — token issuance and validation gateway
- ID Generator Service — generates Functional IDs for registrants
- Master Data Service — provides Partner and Geo Lookup data
- Keycloak — OIDC/OAuth provider behind the IAM Service
- MOSIP KeyManager — cryptographic key management, included in the deployment Helm chart
- MinIO and Postgres — infrastructure dependencies bundled in the deployment chart
- PBMS, Bridge, SPAR — other OpenG2P products that share the common staff portal UI
- DCI — data-sharing standard supported by openg2p-registry-standards

## Notes for synthesis

- The deployable-runtimes table (5 rows) and the `openg2p-registry-apis` section (4 listed API runtimes) are inconsistent: the table names only Staff Portal API and Partner API, silently omitting the Beneficiary Portal API and Agency Portal API runtimes that the repository section describes. Entity synthesis should reconcile this and list all four API runtimes.
- `openg2p-registry-core` being a library embedded in each runtime — rather than a separately deployed service — is architecturally significant; entity pages should not model it as a deployable.
- The singleton constraint on Celery Beat Producer is operationally critical and should be surfaced in any deployment or entity page covering the Celery layer.
- No version numbers or commit SHAs are present in this source; the deployment page cross-referenced as "Registry Helm Chart 4.x" may provide version pinning.
