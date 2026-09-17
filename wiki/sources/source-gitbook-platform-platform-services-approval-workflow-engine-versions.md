---
title: AWE Versions — Approval Workflow Engine version history
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-versions
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/versions.md
related: []
tags:
  - awe
  - approval-workflow-engine
  - versions
  - releases
  - helm
  - docker
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: f2945046136a361d5d9089381f2c01386d30ea90095dd4fbc2bcbc799885e849
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/versions.md`, part of the OpenG2P platform documentation for the Approval Workflow Engine.

## Summary

This page is the authoritative version table for the Approval Workflow Engine (AWE). All artefacts — source code, Docker images, and Helm chart — are co-located in the single `awe` repository on GitHub. Images publish to Docker Hub under `openg2p/openg2p-awe` and `openg2p/openg2p-awe-ui`; the Helm chart publishes to `openg2p-helm`. The stable release line progressed from v1.0.0 (June 2026, first tagged release) through 1.1.0, 1.2.0, 1.2.1, and 1.2.2, with a `develop` branch (`0.0.0-develop.N`) tracking in-progress work. AWE is deployed per caller module — each integration (e.g., Registry, PBMS) gets its own database, Keycloak clients, and Helm release.

## Key claims

- All AWE artefacts (source, Docker images, Helm chart) live in the single repository `OpenG2P/awe`; the chart publishes to `openg2p-helm`.
- The `develop` branch uses chart version `0.0.0-develop.<run-number>` and Docker tag `develop`; tagged releases carry semantic versions across all artefacts.
- v1.0.0 (19 Jun 2026) was the first tagged release: multi-stage approval engine with versioned policies, Keycloak-native approver resolution, signed webhook callbacks, admin UI, and Helm chart; Registry was the first caller integration.
- 1.1.0 (17 Jul 2026) added Keycloak user-management endpoints and UI, and `assignee_name` on ApprovalTask.
- 1.2.0 (01 Sep 2026) added multiple Keycloak issuer support (`issuer` + `additional_issuers`), configurable SSL verify, a policy view in the UI, an IAM registration Job for the admin SPA, indexing on ApprovalTask and ApprovalDecision, and pinned `keycloak-init` to `1.2.0`.
- 1.2.1 pinned chart image tags to `1.2.1`; 1.2.2 added PostgreSQL `pg_trgm` extension for trigram text search on approval tasks.
- The in-progress `develop` build (0.0.0-develop.90, last modified 03 Sep 2026) replaces Uvicorn with Gunicorn, adds DB pool/query-cache tuning, and bumps `openg2p-fastapi-common` to `1.2.0`.
- AWE is deployed per caller module — e.g., `registry-awe` for the Registry, `pbms-awe` for PBMS — each with its own database, Keycloak clients, and Helm release name.
- The versions table in this document is declared the single source of truth; the README must not duplicate it.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the OpenG2P service for multi-stage approval flows.
- **`0.0.0-develop.<run-number>`** — the Helm chart versioning scheme used on the `develop` branch, where `<run-number>` is the CI pipeline run number.
- **caller module** — the OpenG2P module (e.g., Registry, PBMS) that integrates with AWE; each gets its own isolated deployment.
- **`openg2p-fastapi-common`** — shared FastAPI library used by AWE; version `1.2.0` is targeted in the develop build.
- **`keycloak-init`** — a Helm sub-chart or job used to bootstrap Keycloak configuration for AWE; versioned separately (pinned to `1.2.0` in AWE 1.2.0).
- **`pg_trgm`** — PostgreSQL trigram extension added in 1.2.2 to support text search on approval tasks.

## Cross-references

- Approval Workflow Engine (AWE) — the service this version history describes
- OpenG2P Registry — first caller integration for AWE, referenced via `integration-with-registry.md`
- PBMS (Programme and Beneficiary Management System) — second named caller deployment (`pbms-awe`)
- Keycloak — identity provider used for approver resolution and user management
- `openg2p-fastapi-common` — shared FastAPI library dependency
- `openg2p-helm` — the Helm chart repository where AWE charts are published

## Notes for synthesis

- The version table is self-declared as the single source of truth; README should not duplicate it — worth flagging to entity synthesis so the entity page points here rather than summarising the table independently.
- The shift from Uvicorn to Gunicorn in develop is a notable runtime change that may affect deployment and performance characteristics; entity synthesis should note this transition is in progress, not yet released.
- Per-caller deployment topology (isolated database, Keycloak clients, Helm release per integration) is a key architectural claim that should be captured in the AWE entity page.
- The v1.0.0 release notes are referenced at `releases/v1.0.0.md` — that page has not been ingested; synthesis may want to flag it for ingestion to capture detailed first-release semantics.
