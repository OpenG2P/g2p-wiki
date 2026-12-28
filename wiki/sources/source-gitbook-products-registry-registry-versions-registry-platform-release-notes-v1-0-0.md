---
title: Registry Platform Release Notes v1.0.0
type: source
slug: >-
  source-gitbook-products-registry-registry-versions-registry-platform-release-notes-v1-0-0
sources:
  - >-
    gitbook/products/registry/registry/versions/registry-platform-release-notes-v1.0.0.md
related: []
tags:
  - registry
  - release-notes
  - registry-platform
  - consolidation
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: a4dec16bf490ccbca87dc52d5d9624b1cd9dcc0d60e41f8a2943662b1edabccf
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/versions/registry-platform-release-notes-v1.0.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-platform-release-notes-v1.0.0.md`, sourced from the OpenG2P documentation repository. Covers the first semantic-version tag of the consolidated `registry-platform` repository, released 19-Jun-2026.

## Summary

`registry-platform` v1.0.0 is the first tagged release of a single consolidated repository that replaces seven deprecated `openg2p-registry-gen2-*` split repositories. The platform is explicitly described as a platform, not a deployable product — operators deploy a **manifestation** that combines platform runtimes with domain-specific models, Docker build scripts, and a self-contained Helm chart. The release includes eight versioned components: a core library, three portal APIs (Staff, Partner, Beneficiary), Celery beat producers and workers, a Staff Portal UI, and a shared UI widget library. Five external dependencies are required or optional: IAM Service, ID Generator, Master Data Service, MinIO/S3, and optionally AWE v1.0.0 for multi-stage approval gating.

## Key claims

- v1.0.0 was released 19-Jun-2026 as the first semantic-version tag on the consolidated `registry-platform` repository.
- The consolidation deprecates seven prior split repositories (`openg2p-registry-gen2-core`, `-apis`, `-celery`, `-staff-portal-ui`, `-ui-widgets`, `-deployment`, and `openg2p-registry-gen2`).
- `registry-platform` is a **platform**, not a deployable product; each deployment requires a separate **manifestation** repository supplying domain-specific models and a Helm chart.
- The core platform carries no domain model; domain registers and metadata are supplied by manifestations (domain agnosticism).
- All writes flow through staged change requests with verification and approval workflows (change request infrastructure is a first-class platform feature).
- Supporting documents for change requests are stored in MinIO/S3, with metadata in the platform database.
- A declarative UI widget library renders forms from JSON schema (dynamic UI rendering).
- The platform includes hooks and metadata for Approval Workflow Engine (AWE) integration, with AWE v1.0.0 as the compatible version.
- Platform source tags and manifestation image/chart tags are tracked independently (known issue).
- Legacy Helm chart versions 4.0.0 and 4.1.0 predate this consolidation and are documented for reference only.
- As of this document, the current tagged release is v1.1.0 with ongoing 1.1.x fixes on the `1.1` branch.
- The UI widget library (`@openg2p/registry-widgets`) ships at version 1.1.2 even though all other components are at 1.0.0.

## Terminology introduced

- **registry-platform** — the consolidated single-repository source for the OpenG2P Registry, containing core library, APIs, Celery workers, and UI components.
- **manifestation** — a deployable product assembled from `registry-platform` runtimes plus domain-specific models, Docker build scripts, and a self-contained Helm chart; not the same as `registry-platform` itself.
- **domain agnosticism** — the design principle that the core platform carries no domain model; registers and metadata are supplied by the manifestation layer.
- **Change request infrastructure** — the platform-level mechanism requiring all writes to flow through staged change requests with verification and approval steps.
- **AWE (Approval Workflow Engine)** — an optional integration component that provides multi-stage approval gating for change requests; compatible version at this release is AWE v1.0.0.
- **openg2p-registry-gen2** — the deprecated family of split repositories that `registry-platform` replaces.

## Cross-references

- registry-platform (GitHub repository: [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform))
- Staff Portal API (`openg2p-registry-staff-portal-api`)
- Partner API (`openg2p-registry-partner-api`)
- Beneficiary Portal API (`openg2p-registry-bene-portal-api`)
- Staff Portal UI (`registry-staff-portal-ui`)
- UI widget library (`@openg2p/registry-widgets`)
- Celery beat producers and workers
- IAM Service (identity and access management, OIDC/OAuth token validation)
- ID Generator (functional ID generation per register metadata)
- Master Data Service (partner and geo lookup)
- MinIO / S3 (document storage for change-request attachments)
- Approval Workflow Engine (AWE) v1.0.0
- Registry Platform Release Notes v1.1.0

## Notes for synthesis

- The platform/manifestation split is architecturally significant and should be surfaced prominently in any entity page for `registry-platform` or the OpenG2P Registry. The document is explicit that operators never deploy `registry-platform` directly.
- The UI widget library version (1.1.2) diverging from all other components (1.0.0) is unexplained in this document and may warrant a note in entity pages.
- The independent versioning of platform source tags versus manifestation image/chart tags is called out as a known issue, which may cause confusion in operator deployments and is worth flagging in any playbook or entity page covering Registry deployment.
- Legacy Helm chart versions 4.0.0 and 4.1.0 predate the consolidation; synthesis passes should not treat those version numbers as applying to `registry-platform`.
- OpenAPI specs are located under `registry-platform/apis/docs/openapi/` — this path is useful for entity page `Where to read deeper` pointers.

## Links in the source

- [registry-platform](https://github.com/OpenG2P/registry-platform/tree/v1.0.0)
- [registry-platform:v1.0.0](https://github.com/OpenG2P/registry-platform/releases/tag/v1.0.0)
