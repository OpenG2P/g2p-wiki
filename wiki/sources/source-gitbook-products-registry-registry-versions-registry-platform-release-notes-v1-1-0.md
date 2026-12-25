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
  - versioning
  - awe
  - documents
  - security
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 3ab77f71cee9d8a3da322435ffea96fe539ac2c7e31c38f157afc2d44f0adc92
source_urls:
  - https://docs.openg2p.org/products/registry/registry/versions/registry-platform-release-notes-v1.1.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-platform-release-notes-v1.1.0.md`, part of the OpenG2P Registry Platform product documentation.

## Summary

Registry Platform v1.1.0 is a tagged release dated 06-Jul-2026, building on v1.0.0 across all platform modules (core, Staff Portal API, Partner API, Beneficiary Portal API, Celery beat producers, Celery workers, Staff Portal UI), each at version 1.1.0; the UI widget library ships at 1.1.4. The primary themes are: full AWE (Approval Workflow Engine) integration into Staff Portal and APIs, a major document handling refactor (unified controller, abstract MinIO client, upload profiles), Partner Management repointed to commons-services, and Staff Portal security hardening covering CSRF, cookie domain, and CSP. Supporting changes include attribute/reference data search APIs, intake-form application-reference generation, and record-level access via `BaseRepository` generics. Ongoing 1.1.x fixes land on the [`1.1`](https://github.com/OpenG2P/registry-platform/tree/1.1) branch ahead of patch tags.

## Key claims

- All platform modules are at version 1.1.0; the UI widget library (`@openg2p/registry-widgets`) is at 1.1.4.
- AWE integration adds `list_tasks_for_request` endpoint, `assignee_name` on `ApprovalTask`, a pre-approve hook, rollback on terminal validation failure, and an Approvals list in Staff Portal.
- Document handling was refactored with a unified document controller, an abstract `MinioClient`, and upload validation profiles (logo, favicon, register icon, dashboard image; 1 MB limit); the legacy template-file controller was removed.
- Partner Management is repointed to commons-services (not bundled in the registry chart); WJS (Webhook Job Service) support was enhanced.
- Staff Portal security changes include client-side and server-side CSRF token handling, a `cookieDomain` environment variable for cross-subdomain auth cookies, and CSP extended with `upgrade-insecure-requests`.
- Attribute labels were renamed to "reference data" across UI and APIs; attribute and attribute-value search APIs were added.
- Record-level access is implemented via `BaseRepository` with generics.
- Application reference field added to intake forms with a configurable reference generator and a generation API.
- The source repository migrated from GitHub to GitLab; the GitHub repository at [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform) is now read-only.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — the approval workflow service integrated into Registry Platform; installed via commons-services.
- **commons-services** — a shared service layer that provides AWE and Partner Management to the registry (not bundled in the registry chart).
- **WJS (Webhook Job Service)** — a webhook-based job service whose support was extended in this release.
- **`BaseRepository` generics** — the approach used for record-level (row-level) access filtering in repository classes.
- **Upload validation profiles** — per-asset upload constraints (file type, size limit) enforced on document uploads (logo, favicon, register icon, dashboard image).
- **Reference data** — the new name for what was previously called "attribute labels" across UI and APIs.
- **`cookieDomain`** — an environment variable that controls the domain scope of Staff Portal auth cookies for cross-subdomain deployments.

## Cross-references

- Registry Platform (entity), specifically Staff Portal API, Partner API, Beneficiary Portal API, Core library, Celery workers
- AWE (Approval Workflow Engine) — external dependency, v1.0.0, consumed from commons-services
- Partner Management — consumed from commons-services
- MinIO / S3 — document storage backend
- IAM Service — Staff Portal application self-registration; registry pushes tile/roles/permissions at install time
- Master Data Service — partner and geo lookup; geo reference data seeding

## Notes for synthesis

- The repository migration from GitHub to GitLab is noted inline but not elaborated; the canonical source is now GitLab, and the GitHub URL is read-only. Entity pages for registry-platform should reflect this.
- The `develop` branch carries one commit ahead of the [`1.1`](https://github.com/OpenG2P/registry-platform/tree/1.1) support line (a permission decorator on one API); this signals the branching/release model for the 1.1.x line.
- The rename of "attribute labels" to "reference data" is a terminology change that may surface as inconsistency in older source pages still using the old name — worth flagging for contradiction detection.

## Links in the source

- [registry-platform](https://github.com/OpenG2P/registry-platform/tree/1.1.0)
