---
title: Registry Platform Release Notes - v1.0.0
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
  - versioning
  - registry-platform
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: d9b4fb3be233752f0dec4124f295c9db58fbf3271019f0830c36cc15a3a33164
source_urls:
  - https://docs.openg2p.org/products/registry/registry/versions/registry-platform-release-notes-v1.0.0
---
## Origin

GitBook page at `gitbook/products/registry/registry/versions/registry-platform-release-notes-v1.0.0.md`, documenting the v1.0.0 tag of the consolidated `registry-platform` repository released on 19-Jun-2026.

## Summary

registry-platform v1.0.0 is the first semantic-version tag on the consolidated OpenG2P Registry platform repository, which supersedes seven deprecated `openg2p-registry-gen2-*` split repositories. The platform ships eight versioned components (core library, three portal APIs, Celery beat producers, Celery workers, Staff Portal UI, and a UI widget library), all at 1.0.0 except the widget library which is at 1.1.2. The platform is explicitly not a deployable product: operators deploy a _manifestation_ that combines platform runtimes with domain-specific models, a Docker build, and a self-contained Helm chart. Key capabilities include domain-agnostic metadata-driven extensibility, a change-request-first write pipeline with staged verification and approval, MinIO-backed document storage for change-request attachments, a declarative JSON-schema-driven UI widget library, and optional integration with the Approval Workflow Engine (AWE v1.0.0).

## Key claims

- registry-platform v1.0.0 was tagged on 19-Jun-2026 and is the first semantic-version release of the consolidated repository.
- The platform replaces seven deprecated Gen 2 split repositories (`openg2p-registry-gen2-core`, `-apis`, `-celery`, `-staff-portal-ui`, `-ui-widgets`, `-deployment`, and `openg2p-registry-gen2-*` collectively).
- The platform carries no domain model; domain-specific registers and metadata are supplied by manifestation repositories.
- All writes to the registry flow through staged change requests with verification and approval rather than direct mutations.
- Change-request supporting documents are stored in MinIO/S3 with metadata in the platform database.
- The Staff Portal UI renders forms dynamically from a declarative JSON schema via the `@openg2p/registry-widgets` library.
- AWE integration is optional: when enabled it gates change requests behind a multi-stage approval workflow.
- Docker images for deployable registry products are built by manifestation repositories, not by the platform repository itself.
- Platform source tags and manifestation image/chart tags are tracked independently (known issue).
- Legacy Helm chart versions (4.0.0, 4.1.0) predate the consolidation and belong to the old split-repo history, not to registry-platform.
- The current release at the time of writing is v1.1.0; active development is on the `develop` branch.

## Terminology introduced

- **registry-platform** — the consolidated source repository for the OpenG2P Registry platform; not itself deployable.
- **manifestation** — a deployment-ready product assembled from the platform runtimes plus domain-specific models, Docker build scripts, and a Helm chart.
- **Change request infrastructure** — the platform-level mechanism by which all data writes are staged, verified, and approved before committing.
- **AWE (Approval Workflow Engine)** — an optional external service that provides multi-stage approval gating for change requests.
- **openg2p-registry-gen2-*** — the family of deprecated split repositories superseded by registry-platform.
- **Domain agnosticism** — the design property that the core platform carries no domain model; domain registers are injected by manifestations.

## Cross-references

- Registry platform repository (github.com/OpenG2P/registry-platform)
- Organization of Codebase (developer-zone doc, lists deprecated repositories)
- Metadata-Driven Extensibility feature doc
- Change Management and Approval Workflow feature doc
- Change Management design doc
- Dynamic UI Rendering feature doc
- AWE Integration design doc
- IAM Service (OIDC/OAuth token validation dependency)
- ID Generator (functional ID generation dependency)
- Master Data Service (partner and geo lookup dependency)
- MinIO / S3 (document storage dependency)

## Notes for synthesis

- The GitBook hint box labels the repository move as "New home: GitLab" but the URL given is [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform). This is internally contradictory — one of the two is wrong. The entity page for registry-platform should flag this and verify the canonical hosting location before asserting it as fact.
- The platform/manifestation split is architecturally significant and should be captured in the entity page for registry-platform, not just noted in passing. The entity page should clarify what a "manifestation" owns vs what the platform owns.
- The `ui-widgets` package (`@openg2p/registry-widgets`) ships at 1.1.2 rather than 1.0.0 alongside all other components — the reason is not explained in this source.
- Known issue #1 (platform tags vs manifestation tags tracked independently) implies that version pinning in deployment is non-trivial; the entity or playbook pages covering deployment should address how operators reconcile these.

## Links in the source

- [registry-platform](https://github.com/OpenG2P/registry-platform/tree/v1.0.0)
- [registry-platform:v1.0.0](https://github.com/OpenG2P/registry-platform/releases/tag/v1.0.0)
