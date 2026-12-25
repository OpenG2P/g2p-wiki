---
title: Platform Services — README
type: source
slug: source-gitbook-platform-services-readme
sources:
  - gitbook/platform-services/README.md
related: []
tags:
  - platform-services
  - overview
  - services
  - libraries
  - third-party
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: cedebd0d4b39b79906642396ca356a4c79109e965e6f5dbfd9ec576415e17666
source_urls:
  - https://docs.openg2p.org/platform/platform-services
---
## Origin

GitBook page at `gitbook/platform-services/README.md` — the top-level index of OpenG2P platform services, libraries, and third-party dependencies.

## Summary

This page catalogues the shared, cross-cutting capabilities that underpin every OpenG2P product (Registry, PBMS, G2P Bridge, SPAR, OpenAgriStack). It enumerates thirteen first-party services with their GitHub repositories, eleven shared libraries with technical package names and consumers, and fourteen third-party services installed via Commons Helm charts. The source draws a clear distinction between services OpenG2P runs (IAM, Consent Management, Staff Portal, etc.) and libraries it ships as reusable packages (FastAPI Common, IAM Core, Notification Connector, etc.). It points to `https://openg2p.github.io/versions/index.html` as the authoritative source for published versions and change logs.

## Key claims

- OpenG2P platform services provide shared capabilities consumed by Registry, PBMS, G2P Bridge, SPAR, and OpenAgriStack.
- Identity & Access Management (IAM) is built on Keycloak and covers users, roles, and logins for staff, agents, and partners; repository [`OpenG2P/iam`](https://github.com/OpenG2P/iam).
- Consent Management records consents and enforces them on every data request; includes the Partner Consent Portal; repository [`OpenG2P/consent-manager`](https://github.com/OpenG2P/consent-manager).
- `openg2p-fastapi-common` is the foundational Python library used by most services: IAM, Consent Manager, Partner Management, Master Data, G2P Insights, Registry Platform, PBMS, G2P Bridge, SPAR, and the OAS Composite.
- `iam-core` (from [`OpenG2P/iam`](https://github.com/OpenG2P/iam)) is the auth library consumed by Registry Platform, Master Data, G2P Bridge, and the OAS Composite.
- PostgreSQL, Keycloak, Redis, Kafka, Garage (S3-compatible), Novu, Superset, ODK Central, eSignet, Keymanager, Inji Certify/Verify, WebSub, and Artifactory are the third-party services; most are installed via Commons Helm charts.
- `postgres-init` and `keycloak-init` are infrastructure bootstrap libraries used by almost every service.
- G2P Bridge Models (`openg2p-g2p-bridge-models`) are consumed by PBMS; SPAR Models (`openg2p-spar-models`) are consumed by G2P Bridge.
- Keymanager (MOSIP) is used for signing keys in PBMS's G2P Bridge disbursement requests and optionally by registries; it is off by default for registries.

## Terminology introduced

- **Platform Services** — the set of shared, cross-cutting OpenG2P services and libraries that every product builds on.
- **IAM Core** (`iam-core`) — the Python auth/permission library extracted from the IAM service.
- **FastAPI Common** (`openg2p-fastapi-common`) — the shared Python base library for OpenG2P's FastAPI services.
- **Commons Helm charts** — the umbrella Helm chart that installs most third-party dependencies.
- **G2P Insights** — OpenG2P's reporting and analytics service (dashboards and map drill-down), repository [`OpenG2P/g2p-insights`](https://github.com/OpenG2P/g2p-insights).
- **Garage** — the S3-compatible object storage used by OpenG2P (from Deuxfleurs).
- **eSignet** — MOSIP's OpenID Connect national-ID login integration.
- **Approval Workflow Engine (AWE)** — multi-stage approval service for registrations and changes.
- **Master Data Service (Catalogue)** — reference data service covering lists, geography, and country packs.

## Cross-references

- Identity & Access Management (IAM) — Keycloak-based service for users, roles, and logins
- Staff Portal — per-operator start page linking to available applications
- Consent Management — consent recording and enforcement, Partner Consent Portal
- Partner Management — partner onboarding, keys, and data-sharing policies
- Audit Manager — audit trail for all platform actions
- Master Data Service — reference data and geography
- Approval Workflow Engine (AWE) — multi-stage approval flows
- ID Generator — unique ID generation for records
- Connector — batch import of records from external systems
- Verifiable Credentials — Inji Certify/Verify integration
- Reporting & Analytics (G2P Insights) — dashboards and map drill-down
- Registry Platform — primary consumer of FastAPI Common, IAM Core, Notification Connector, Registry Widgets, OpenG2P Data
- PBMS — consumes G2P Bridge Models
- G2P Bridge — consumes SPAR Models, IAM Core, FastAPI Common
- SPAR — consumes FastAPI Common
- OpenAgriStack (OAS) Composite — consumes FastAPI Common, IAM Core
- Commons Helm Chart — installs most third-party dependencies

## Notes for synthesis

- The page is a directory/index; it does not describe any single service in depth. Entity pages for each service must draw on their own dedicated GitBook pages and repos.
- Library consumer lists (which services use `openg2p-fastapi-common`, `iam-core`, etc.) are explicitly enumerated here and are authoritative for dependency mapping.
- Keymanager's "off by default" flag for registries is a notable conditional dependency that entity pages for Registry and G2P Bridge should capture.
- No versioning information is provided inline; versions are deferred to `https://openg2p.github.io/versions/index.html`.
- The Notification service has two distinct artefacts: `openg2p-notification` (server-side connector) and `@openg2p/notification` (front-end client) — synthesis passes should not conflate them.

## Links in the source

- [OpenG2P/staff-portal](https://github.com/OpenG2P/staff-portal)
- [OpenG2P/partner-management](https://github.com/OpenG2P/partner-management)
- [OpenG2P/audit-manager](https://github.com/OpenG2P/audit-manager)
- [OpenG2P/master-data-service](https://github.com/OpenG2P/master-data-service)
- [OpenG2P/awe](https://github.com/OpenG2P/awe)
- [OpenG2P/id-generator](https://github.com/OpenG2P/id-generator)
- [OpenG2P/registry-connector](https://github.com/OpenG2P/registry-connector)
- [OpenG2P/verifiable-credentials](https://github.com/OpenG2P/verifiable-credentials)
- [OpenG2P/keycloak-themes](https://github.com/OpenG2P/keycloak-themes)
- [OpenG2P/mock-id-system](https://github.com/OpenG2P/mock-id-system)
- [OpenG2P/openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
- [OpenG2P/notifications](https://github.com/OpenG2P/notifications)
- [OpenG2P/registry-platform](https://github.com/OpenG2P/registry-platform)
- [OpenG2P/g2p-bridge-connectors](https://github.com/OpenG2P/g2p-bridge-connectors)
- [OpenG2P/spar](https://github.com/OpenG2P/spar)
- [OpenG2P/g2p-bridge](https://github.com/OpenG2P/g2p-bridge)
- [OpenG2P/postgres-init](https://github.com/OpenG2P/postgres-init)
- [OpenG2P/keycloak-init](https://github.com/OpenG2P/keycloak-init)
- [OpenG2P/openg2p-data](https://github.com/OpenG2P/openg2p-data)
