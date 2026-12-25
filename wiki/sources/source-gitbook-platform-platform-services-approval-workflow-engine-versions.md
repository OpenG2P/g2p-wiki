---
title: AWE Versions — Approval Workflow Engine version history
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-versions
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/versions.md
related: []
tags:
  - approval-workflow-engine
  - versioning
  - releases
  - helm
  - docker
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 8634bf4f36ed0c71a32de9e2149b30dde295af22cf8e7086648e958e7bd971b1
source_urls:
  - https://docs.openg2p.org/platform/platform-services/approval-workflow-engine/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/versions.md`, part of the OpenG2P platform services documentation for the Approval Workflow Engine (AWE).

## Summary

This page documents the version history of the OpenG2P Approval Workflow Engine. AWE source code, Docker images, and Helm chart all live in the single repository `awe` on GitHub, with the `openg2p-awe` chart and images carrying the same version. Images publish to Docker Hub (`openg2p/openg2p-awe`, `openg2p/openg2p-awe-ui`) and the chart to `openg2p-helm`. The changelog begins at v1.1.0 (17-Jul-2026); v1.0.0 (19-Jun-2026) was the first tagged release, delivering a multi-stage approval engine with versioned policies, Keycloak-native approver resolution, signed webhook callbacks, an admin UI, and a Helm chart. AWE is deployed per caller module — for example, `registry-awe` for the Registry and `pbms-awe` for PBMS — each with its own database, Keycloak clients, and Helm release name.

## Key claims

- AWE source code, Docker images, and Helm chart all live in a single repository named `awe` at `github.com/OpenG2P/awe`.
- The `openg2p-awe` Helm chart and its Docker images share the same version number.
- Docker images publish to Docker Hub under `openg2p/openg2p-awe` (backend) and `openg2p/openg2p-awe-ui` (frontend).
- The Helm chart publishes to `openg2p.github.io/openg2p-helm`.
- The full changelog starts at v1.1.0 (17-Jul-2026); v1.0.0 (19-Jun-2026) was the first tagged release.
- v1.0.0 introduced: multi-stage approval engine, versioned policies, Keycloak-native approver resolution, signed webhook callbacks, admin UI, and Helm chart; the Registry was the first caller integration.
- AWE is deployed per caller module (e.g., `registry-awe` for Registry, `pbms-awe` for PBMS), each deployment receiving its own database, Keycloak clients, and Helm release name.
- All OpenG2P component versions are indexed at `openg2p.github.io/versions`; the AWE-specific changelog is at `openg2p.github.io/versions/awe/CHANGELOG.html`.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the OpenG2P platform service for multi-stage approvals.
- **per-caller deployment** — the pattern of deploying a separate AWE instance (with its own database and Keycloak clients) for each module that uses it (Registry, PBMS, etc.).
- **openg2p-awe chart** — the Helm chart co-versioned with AWE's Docker images, published to `openg2p-helm`.

## Cross-references

- Approval Workflow Engine (AWE) platform service
- Helm & Docker Versioning Strategy and CI (referenced at `releases/helm-docker-versioning-and-ci/README.md`)
- Registry integration with AWE (`integration-with-registry.md`)
- PBMS (mentioned as a caller module)
- Keycloak (used for approver resolution)

## Notes for synthesis

- The changelog URL (`openg2p.github.io/versions/awe/CHANGELOG.html`) and Docker Hub tags are external live URLs — content not captured here; entity synthesis should point at these rather than duplicating release notes.
- The per-caller-deployment pattern (each module gets its own AWE instance with isolated database and Keycloak clients) is architecturally significant and should be surfaced in the AWE entity page's Deployment shape section.
- v1.0.0 release notes are described as living at `releases/v1.0.0.md` relative to the AWE gitbook section — a separate source page may be warranted if that page is ingested.

## Links in the source

- [awe](https://github.com/OpenG2P/awe)
- [v1.0.0](https://github.com/OpenG2P/awe/tree/v1.0.0)
