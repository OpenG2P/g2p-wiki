---
title: "OpenG2P Technology Stack"
type: concept
slug: concept-openg2p-stack
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-deployment
  - concept-change-request-workflow
  - concept-partner-ingestion-pipeline
tags:
  - stack
  - python
  - typescript
  - fastapi
  - nextjs
  - celery
  - kubernetes
  - keycloak
  - meta
created: 2026-05-05
updated: 2026-05-05
confidence: medium
---

## Definition

OpenG2P's reference implementation is a polyglot, container-native stack with a clean split between **Python backends** and **TypeScript/React frontends**, deployed as Helm charts on Kubernetes. This page is the canonical one-stop answer to "what is OpenG2P built with?" — useful for new implementers sizing the skill set, for staff orienting in a new repo, and for the advisor when a user asks a stack-level question. It is not a deployment guide; for that, see the deployment entity and `## Where it appears` below.

The choices are conventional, not exotic. The notable points are not the individual technologies but the consistent layering across modules: every backend service is FastAPI on Python; every frontend is Next.js on React; every async pipeline is Celery; every deployment is Helm; every auth gate is Keycloak + iam_core. New OpenG2P modules follow the same shape.

## Where it appears

**Backend services — Python + FastAPI.** Every Registry Gen2 backend repo is a Python FastAPI application built on the shared `openg2p-fastapi-common` framework: [[entity-openg2p-registry-gen2-apis]] (three FastAPI services: staff portal, beneficiary portal, partner/DCI), [[entity-openg2p-registry-gen2-core]] (controller services and pipeline logic, library-shaped, consumed by the APIs). Authentication and authorization use `openg2p-fastapi-auth` (beneficiary surface) and `iam_core` (`@require_permissions` decorator, staff surface).

**Async / scheduled work — Celery.** [[entity-openg2p-registry-gen2-celery]] hosts Celery Beat (scheduler) and Celery Workers, separated from the API tier into its own repository so workers can scale independently of HTTP pods. The standard Celery task lifecycle applies (`PENDING → STARTED → SUCCESS / FAILURE / RETRY`). Broker is Redis or RabbitMQ (per-deployment choice).

**Frontends — TypeScript + React + Next.js.** [[entity-openg2p-registry-gen2-staff-portal-ui]] is a Next.js 16 / React 19 application running in server mode (`next start`). The build forces `--webpack` rather than the Next.js 16 default Turbopack, due to a compatibility issue with one of the SD-JWT / INJI / registry-widgets dependencies. [[entity-openg2p-registry-gen2-ui-widgets]] provides the shared widget library consumed by staff and beneficiary portals.

**Persistence.** A relational database (PostgreSQL in standard deployments) backs all registry tables, change-request staging tables, and ingestion staging tables. MinIO (or S3-compatible object storage) holds document binaries; metadata for those documents lives in Postgres. No NoSQL surfaces in the core stack.

**Deployment — Helm + Kubernetes.** [[entity-openg2p-registry-gen2-deployment]] packages every component as a Helm chart. Domain-specific registries (NSR, Farmer Registry — see [[comparison-registry-domain-wrappers]]) are *thin wrapper charts* that depend on this base chart as a Helm subchart and override only image repositories and `idgenerator.idTypes`. Cluster orchestration is Rancher in reference deployments.

**Identity and access.** Keycloak provides OIDC for both staff and beneficiaries; `iam_core` enforces fine-grained `<resource>:<action>` permissions at every staff-portal endpoint. Each environment runs its own Keycloak instance.

**Standards / interoperability.** [[entity-openg2p-registry-gen2-standards]] holds Jinja templates for serialising payloads to standards-compliant wire formats (DCI envelopes, etc.). DCI sync-search is exposed at `POST /dci/registry/sync/search` as the read-side counterpart to partner ingest (see [[concept-partner-ingestion-pipeline]]).

## Variants and decisions

**Polyrepo, not monorepo.** Registry Gen2 spans nine repos (apis, core, celery, staff-portal-ui, ui-widgets, standards, deployment, plus the domain wrappers farmer-registry and national-social-registry). The split is along deployment and lifecycle boundaries — services that scale independently or release independently get their own repo. The trade-off is cross-repo coordination cost; the upside is independent versioning and the thin-wrapper extension model that domain registries depend on.

**Python on the backend, TypeScript on the frontend.** Standard split, no FE/BE language unification attempt. The shared contract is the OpenAPI specs in `openg2p-registry-gen2-apis/docs/openapi/` plus the widget library in `openg2p-registry-gen2-ui-widgets`, not a shared codegen pipeline.

**FastAPI over Django/Flask.** All HTTP services are FastAPI on the shared `openg2p-fastapi-common` base. The decorator-driven permission model (`@require_permissions(...)`) is built on top, not borrowed from a framework. Sources are silent on the original FastAPI choice; the consistency across all Gen2 services suggests it is now load-bearing.

**Celery over alternatives.** Async processing is Celery + Beat, not e.g. Temporal or APScheduler in-process. The two-stage [[flow-partner-ingest]] pipeline relies on Celery's queue-and-retry semantics; switching frameworks would re-shape the failure-mode contract.

**Helm subchart wrapping.** Domain registries (NSR, Farmer Registry) deploy as thin Helm wrappers depending on the base chart as a subchart. Helm 3's additive subchart-map merging causes one known wrinkle — see the "Inherited ID-type bleed" note in [[comparison-registry-domain-wrappers]].

**RPC-shaped HTTP, not REST.** Every staff-portal endpoint is a `POST` with a verb-shaped path (`/data-model/create_data_model`, `/change-requests-core-data/approve_change_request_for_core_data`). REST verb semantics don't map to domain operations like "approve" or "finalize"; the project chose RPC-over-HTTP consistently. See [[entity-openg2p-registry-gen2-apis]] for the full pattern.

## Related concepts

- [[concept-partner-ingestion-pipeline]] — the canonical worked example of the FastAPI + Celery split in action.
- [[concept-change-request-workflow]] — the universal write-gate pattern, implemented across all FastAPI backends with `iam_core` permissions.
- [[comparison-registry-domain-wrappers]] — the Helm subchart pattern for new national / domain registries.
- [[concept-json-schema-driven-ui]] — how the TypeScript/React frontends consume registry metadata to render dynamically.
