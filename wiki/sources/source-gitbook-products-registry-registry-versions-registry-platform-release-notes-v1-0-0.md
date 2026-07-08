---
title: Registry Platform Release Notes - v1.0.0
type: source
slug: >-
  source-gitbook-products-registry-registry-versions-registry-platform-release-notes-v1-0-0
sources:
  - >-
    gitbook/products/registry/registry/versions/registry-platform-release-notes-v1.0.0.md
related:
  - entity-iam-service
  - entity-id-generator
  - entity-openg2p-deployment
  - entity-openg2p-iam-service
  - entity-openg2p-staff-portal-ui
  - entity-registry-platform
tags:
  - registry
  - release-notes
  - registry-platform
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 9bfa71bfdf4a9416714cc6c76e6536e29bed99719db510aa490252e6659c39d5
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/versions/registry-platform-release-notes-v1.0.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-platform-release-notes-v1.0.0.md`, documenting the first semantic-version release of the consolidated OpenG2P Registry platform repository, released 19-Jun-2026.

## Summary

registry-platform v1.0.0 is the first tagged release of the consolidated OpenG2P Registry platform repository, replacing seven deprecated Gen 2 split repositories (`openg2p-registry-gen2-*`). The platform is explicitly described as a platform, not a deployable product — operators deploy a "manifestation" that assembles platform runtimes with domain-specific models and a self-contained Helm chart. The release bundles eight versioned components: core ORM library, Staff/Partner/Beneficiary Portal APIs, Celery beat producers and workers, Staff Portal UI, and a shared UI widget library. All at version 1.0.0 except the UI widget library (1.1.2). The platform carries no domain model; domain-specific registers and metadata are supplied by the manifestation.

## Key claims

- registry-platform v1.0.0 is the first semantic-version tag on the consolidated repository, released 19-Jun-2026.
- The consolidation replaces seven deprecated `openg2p-registry-gen2-*` split repositories.
- The platform is domain-agnostic; manifestations supply domain-specific models and Docker build scripts.
- All writes in the platform flow through a staged change-request infrastructure with verification and approval.
- Supporting documents for change requests are stored in MinIO, with metadata in the platform database.
- The Staff Portal UI uses a declarative widget library that renders forms from JSON schema.
- The platform includes hooks and metadata for optional integration with an Approval Workflow Engine (AWE v1.0.0).
- OpenAPI specs are located under `registry-platform/apis/docs/openapi/`.
- Platform source tags and manifestation image/chart tags are tracked independently (known issue).
- Legacy Helm chart versions (4.0.0, 4.1.0) predate this consolidation and are for reference only.

## Terminology introduced

- **registry-platform** — the consolidated single repository for the OpenG2P Registry platform source; replaces the Gen 2 split repos.
- **manifestation** — a deployable product assembled from registry-platform runtimes plus domain-specific models, Docker build scripts, and a self-contained Helm chart.
- **domain agnosticism** — design principle whereby the core platform carries no domain model; all register definitions and metadata are injected by the manifestation.
- **AWE (Approval Workflow Engine)** — optional external component providing multi-stage approval gates for change requests.
- **change request infrastructure** — platform-level mechanism through which all writes are staged, verified, and approved before being committed.

## Cross-references

- Organization of Codebase (developer-zone page describing repo structure and deprecated repositories)
- Metadata-Driven Extensibility (feature page)
- Change Management and Approval Workflow (feature page)
- Change Management design page
- Dynamic UI Rendering (feature page)
- AWE Integration design page
- Versions index page (registry versions listing)
- IAM Service (dependency for OIDC/OAuth token validation)
- ID Generator (dependency for functional ID generation)
- Master Data Service (dependency for partner and geo lookup)
- MinIO / S3 (dependency for document storage)

## Notes for synthesis

- The platform/manifestation split is architecturally significant: entity pages for the registry should distinguish between the platform layer (this repo) and specific deployable manifestations. The release notes do not name any specific manifestation repositories.
- The component list (eight packages all at 1.0.0 except ui-widgets at 1.1.2) suggests the UI widget library had a prior independent version history before the consolidation tag.
- The "known issues" note that platform tags and manifestation image/chart tags are independent is an important operational detail for operators managing upgrades.
- Legacy Helm chart versions 4.0.0 and 4.1.0 are mentioned as pre-dating this repo — the version numbering jump (from 4.x Helm to 1.0.0 platform) could confuse operators; worth flagging in any entity page covering registry deployment.
