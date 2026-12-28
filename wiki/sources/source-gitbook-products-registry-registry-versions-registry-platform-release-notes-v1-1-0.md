---
title: Registry Platform Release Notes - v1.1.0
type: source
slug: >-
  source-gitbook-products-registry-registry-versions-registry-platform-release-notes-v1-1-0
sources:
  - >-
    gitbook/products/registry/registry/versions/registry-platform-release-notes-v1.1.0.md
related: []
tags:
  - registry
  - release-notes
  - v1.1.0
  - registry-platform
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 3fc11cb12c055837880106a9c77ce12afc24c28e9389794914ae47e00e0f89a4
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/versions/registry-platform-release-notes-v1.1.0
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/versions/registry-platform-release-notes-v1.1.0.md`, sourced from the OpenG2P registry-platform repository release notes for version 1.1.0 (released 06-Jul-2026).

## Summary

Registry Platform v1.1.0 is the second major platform release, tagged on the `1.1.0` branch with all platform modules at version `1.1.0` and the UI widget library (`@openg2p/registry-widgets`) at `1.1.4`. The release deepens integration with the Approval Workflow Engine (AWE), refactors document storage and handling into a unified controller with an abstract MinIO client, repoints Partner Management to commons-services, and hardens Staff Portal authentication via CSRF validation, configurable cookie domains, and CSP headers. Additional changes include intake form application references, attribute/reference-data search APIs, data policy extensions to administrative areas, and UI widget library improvements.

## Key claims

- All eight platform components (core library, Staff Portal API, Partner API, Beneficiary Portal API, Celery beat producers, Celery workers, Staff Portal UI, and UI widget library) are versioned at 1.1.0 (UI widgets at 1.1.4).
- AWE integration adds `list_tasks_for_request` endpoint, `assignee_name` on `ApprovalTask`, rollback on terminal approval validation failure, and pre-approve hooks for change requests.
- Document handling was significantly refactored: unified document controller, abstract `MinioClient`, removed legacy template-file controller, and upload validation profiles with 1 MB limits for logos, favicons, register icons, and dashboard images.
- Staff Portal security hardening includes both client-side and server-side CSRF token handling, a `cookieDomain` environment variable for cross-subdomain auth cookies, and CSP header extended with `upgrade-insecure-requests`.
- Partner Management is now consumed from commons-services rather than bundled within the registry chart.
- Attribute labels are renamed to "reference data" across UI and APIs in this release.
- Record-level access uses a `BaseRepository` with generics approach for row-level filtering.
- AWE v1.0.0 is a declared dependency, installed via commons-services; the registry registers a per-instance callback secret.
- Ongoing fixes for the 1.1.x line land on the [`1.1`](https://github.com/OpenG2P/registry-platform/tree/1.1) branch before patch tags such as `v1.1.1`.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — an external service integrated with the registry for managing multi-step approval workflows on change requests; installed via commons-services.
- **commons-services** — a shared services layer from which Partner Management and AWE are now consumed rather than bundled.
- **reference data** — renamed from "attribute labels"; the new unified term used across UI and APIs for attribute-related metadata.
- **upload validation profiles** — configuration-driven rules governing file type and size limits for uploaded assets (logos, favicons, icons).
- **WJS (Webhook Job Service)** — a service for webhook-based job handling, with enhanced support added in this release.
- **`cookieDomain`** — environment variable added to support cross-subdomain authentication cookies in the Staff Portal.
- **BaseRepository generics** — the technical approach used for row-level (record-level) access filtering.

## Cross-references

- Registry Platform v1.0.0 (previous version)
- AWE (Approval Workflow Engine) — commons-services
- Partner Management — commons-services
- MinIO / S3 — document storage
- Master Data Service — partner and geo lookup
- IAM Service — Staff Portal self-registration, tile/roles/permissions push at install
- g2p-bridge — referenced via `pmSeedClientId` pattern for PM-seed auth alignment
- Staff Portal UI
- Beneficiary Portal API
- Intake Forms design (`../design/intake-forms/`)
- Change Management design (`../design/change-management.md`)
- AWE Integration design (`../design/awe-integration.md`)
- Metadata-Driven Extensibility feature (`../features/metadata-driven-extensibility.md`)
- Dynamic UI Rendering feature (`../features/dynamic-ui-rendering.md`)

## Notes for synthesis

- The `develop` branch carries in-progress work (noted as one commit: permission decorator on one API) ahead of the [`1.1`](https://github.com/OpenG2P/registry-platform/tree/1.1) support line; the boundary between released and in-progress code is worth tracking in entity pages.
- The rename of "attribute labels" to "reference data" is a terminology change that may create inconsistency with documentation covering earlier versions; synthesis passes should flag this if older pages use the prior term.
- The document handling refactor (removing legacy template-file controller) represents a breaking architectural change relative to v1.0.0; entity pages for the registry should reflect the post-refactor shape.
- Partner Management being repointed to commons-services rather than bundled changes the deployment topology; the registry helm chart entity page should reflect this dependency shift.

## Links in the source

- [github.com/OpenG2P/registry-platform](https://github.com/OpenG2P/registry-platform)
- [registry-platform](https://github.com/OpenG2P/registry-platform/tree/1.1.0)
