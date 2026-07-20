---
title: AWE Versions
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-versions
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/versions.md
related:
  - entity-awe
tags:
  - awe
  - versions
  - approval-workflow-engine
  - release-history
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: e8fe4588e8b1f2e103ea0c52f37551d2ebd09981a094ed617e503e8368316299
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/versions.md` — the version history for the OpenG2P Approval Workflow Engine (AWE).

## Summary

AWE source code, Docker images, and Helm chart all reside in a single GitLab repository (`gitlab.com/openg2p/awe`). The project has migrated from GitHub/Docker Hub to GitLab: images now publish to the GitLab Container Registry and the chart to the shared `openg2p/charts` catalogue. Two versions exist: `v1.0.0` (first tagged release, June 2026, artefacts still on Docker Hub and GitHub Helm repo) and `0.0.0-develop` (active development branch, artefacts on GitLab). AWE is deployed per caller module — each integration (e.g., Registry, PBMS) gets its own database, Keycloak clients, and Helm release.

## Key claims

- AWE lives in a single monorepo at `gitlab.com/openg2p/awe`, covering source, Docker images, and Helm chart.
- `v1.0.0` is the first tagged release (tagged 19 Jun 2026); its artefacts remain on Docker Hub (`openg2p/openg2p-awe:v1.0.0`, `openg2p/openg2p-awe-ui:v1.0.0`) and the GitHub Helm repo.
- `v1.0.0` features include multi-stage approval engine, versioned policies, Keycloak-native approver resolution, signed webhook callbacks, admin UI, and Helm chart; Registry is cited as the first caller integration.
- The `develop` branch carries chart version `0.0.0-develop`; images are tagged `develop` and publish to `registry.gitlab.com/openg2p/awe/`.
- AWE is deployed per caller module (e.g., `registry-awe`, `pbms-awe`), each with its own database, Keycloak clients, and Helm release name.
- The shared Helm chart catalogue is at `gitlab.com/openg2p/charts`.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the OpenG2P multi-stage approval service.
- **Caller module** — an OpenG2P module that integrates AWE (e.g., Registry, PBMS); each gets its own isolated AWE deployment.
- **`0.0.0-develop`** — the in-progress Helm chart version tracking the `develop` branch.

## Cross-references

- Approval Workflow Engine (AWE) entity
- Registry module (first documented AWE caller integration)
- PBMS (cited as a second AWE caller)
- Keycloak (used for approver resolution and per-deployment Keycloak clients)
- `openg2p/charts` shared Helm catalogue
- AWE v1.0.0 release notes page (`releases/v1.0.0.md`)
- AWE Registry integration design page (`integration-with-registry.md`)

## Notes for synthesis

- The migration from GitHub/Docker Hub to GitLab is complete for `develop`-branch work; `v1.0.0` artefacts intentionally remain on the old registries. Entity pages for AWE should reflect both registries depending on the version being referenced.
- The per-caller deployment model (separate DB, Keycloak clients, Helm release per module) is architecturally significant and should be captured in the AWE entity page under Deployment shape.
- No version between `v1.0.0` and `develop` is listed; the table may be sparse at this early stage of the project's release history.
