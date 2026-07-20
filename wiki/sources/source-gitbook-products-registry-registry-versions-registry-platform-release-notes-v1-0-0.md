---
title: Registry Platform Release Notes - v1.0.0
type: source
slug: >-
  source-gitbook-products-registry-registry-versions-registry-platform-release-notes-v1-0-0
sources:
  - >-
    gitbook/products/registry/registry/versions/registry-platform-release-notes-v1.0.0.md
related:
  - entity-registry-platform
tags:
  - registry
  - release-notes
  - versioning
  - consolidation
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: d6da256667ce6c9c09145dbf8fbb919aa43acaf44ce4149fd736f77cfb36ca81
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/versions/registry-platform-release-notes-v1.0.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-platform-release-notes-v1.0.0.md`, documenting the v1.0.0 release of the `registry-platform` GitHub repository (tagged 19-Jun-2026).

## Summary

registry-platform v1.0.0 is the first semantic-version tag on the consolidated OpenG2P Registry platform repository, released 19 June 2026. It replaces seven deprecated Gen 2 split repositories (`openg2p-registry-gen2-*`) with a single monorepo containing the core library, three portal APIs (Staff, Partner, Beneficiary), Celery beat producers and workers, the Staff Portal UI, and a shared UI widget library. The platform is domain-agnostic — it carries no domain models; operators deploy a *manifestation* that layers domain-specific models, Docker build scripts, and a Helm chart on top. Key platform capabilities include a change-request infrastructure (all writes are staged and require approval), MinIO-backed document storage, a declarative JSON-schema-driven dynamic UI, and hooks for AWE (Approval Workflow Engine) integration.

## Key claims

- v1.0.0 is the first tagged release of `registry-platform`; there is no previous version in this repository.
- The repository consolidates seven deprecated `openg2p-registry-gen2-*` split repos into a single source tree.
- `registry-platform` is a **platform**, not a deployable product; a deployable unit is called a **manifestation** and lives in its own repository.
- All eight components (core, three APIs, two Celery runtimes, UI, widgets) are versioned at 1.0.0 in this tag, except the UI widget library which is at 1.1.2.
- All writes to registry data flow through staged change requests with verification and approval — no direct writes.
- Supporting documents for change requests are stored in MinIO/S3 with metadata in the platform DB.
- AWE integration is optional; it adds a multi-stage approval gate on change requests.
- OpenAPI specs reside under `registry-platform/apis/docs/openapi/`.
- Platform source tags and manifestation image/chart tags are tracked independently (known issue).
- The current latest tagged release at time of writing is v1.1.0.

## Terminology introduced

- **registry-platform** — the consolidated single-repository source for the OpenG2P Registry platform layer.
- **manifestation** — a deployable registry product assembled from registry-platform runtimes plus domain-specific models, Docker build scripts, and a Helm chart; lives in its own repository.
- **AWE (Approval Workflow Engine)** — optional multi-stage approval system that can gate registry change requests.
- **Change request** — the staging mechanism through which all registry data writes flow before being committed.
- **openg2p-registry-gen2-*** — the deprecated set of split repositories replaced by registry-platform.

## Cross-references

- registry-platform GitHub repository (OpenG2P/registry-platform)
- IAM Service — OIDC/OAuth token validation for Staff and Partner APIs
- ID Generator — functional ID generation per register metadata
- Master Data Service — partner and geo lookup data
- MinIO / S3 — document storage for change-request attachments
- AWE (Approval Workflow Engine) v1.0.0 — optional approval gate for change requests
- Organization of Codebase documentation (developer zone)
- Metadata-Driven Extensibility feature documentation
- Change Management and Approval Workflow feature documentation
- Dynamic UI Rendering feature documentation
- AWE Integration design documentation

## Notes for synthesis

- The platform/manifestation split is architecturally significant and should be captured in the entity-registry-platform page if not already reflected there — the entity must not be described as a directly deployable product.
- The deprecation of seven `openg2p-registry-gen2-*` repos is a breaking-change boundary; any entity or source pages referencing those repos should note they are superseded.
- The UI widget library version (1.1.2) diverging from the rest (1.0.0) at first tag may indicate the widgets were developed ahead of the platform consolidation — worth flagging for the entity page.
- Known issue around independent versioning of platform source tags vs. manifestation image/chart tags is a potential source of confusion for operators; the entity page should surface this.
