---
title: AWE Versions
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-versions
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/versions.md
related: []
tags:
  - awe
  - versions
  - approval-workflow-engine
  - helm
  - docker
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 7844462b8fc25460bffa5cc06df6533dcb182acf2f4bb94e271a48d58747d781
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/versions.md`, documenting the version history of the OpenG2P Approval Workflow Engine (AWE).

## Summary

The AWE codebase, Docker images, and Helm chart all live in a single repository (`awe`) which has moved to GitLab. The develop branch carries chart version `0.0.0-develop` and images tagged with the branch name; tagged releases use semantic versions on both git tags and published artefacts. Since the migration to GitLab, images publish to the GitLab Container Registry and the chart to the shared `openg2p-helm` catalogue. The sole tagged release, `v1.0.0` (19 Jun 2026), predates the GitLab move — its artefacts remain on Docker Hub and the GitHub Helm repo. AWE is deployed per caller module (e.g., `registry-awe`, `pbms-awe`), each with its own database, Keycloak clients, and Helm release name.

## Key claims

- All AWE artefacts (source, Docker images, Helm chart) live in a single repository named `awe`, now hosted on GitLab.
- The develop branch publishes chart version `0.0.0-develop` and Docker images tagged `develop` to the GitLab Container Registry.
- `v1.0.0` is the first and only tagged release as of the document date (19 Jun 2026); its artefacts are on Docker Hub and the GitHub Helm repo, not GitLab.
- `v1.0.0` includes: multi-stage approval engine with versioned policies, Keycloak-native approver resolution, signed webhook callbacks, an admin UI, and a Helm chart. Registry is the first documented caller integration.
- The shared Helm catalogue is `openg2p-helm` at `openg2p.github.io/openg2p-helm`.
- AWE is deployed per-caller: each calling module (Registry, PBMS, etc.) gets a dedicated AWE deployment with its own database and Keycloak clients.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the OpenG2P platform service for multi-stage approval flows.
- **Caller module** — the OpenG2P module that integrates with and owns a dedicated AWE deployment (e.g., Registry, PBMS).
- **Versioned policies** — AWE's mechanism for managing approval rules across versions (introduced in v1.0.0).
- **Keycloak-native approver resolution** — AWE resolves approvers directly from Keycloak rather than maintaining its own user store.
- **Signed webhook callbacks** — AWE's mechanism for notifying caller modules of approval decisions.

## Cross-references

- Approval Workflow Engine (AWE) platform service
- OpenG2P Registry (first caller integration)
- PBMS (cited as another caller)
- Keycloak (IdP used for approver resolution)
- `openg2p-helm` shared Helm catalogue
- AWE v1.0.0 release notes (`releases/v1.0.0.md`)
- AWE Integration with Registry (`integration-with-registry.md`)

## Notes for synthesis

- The document confirms AWE follows a single-repo, per-caller-deployment model — a non-obvious operational pattern worth surfacing in any AWE entity page.
- The artefact split (v1.0.0 on Docker Hub / GitHub; develop onward on GitLab) is a migration artefact that may confuse operators looking for images; worth flagging in the entity page under deployment shape.
- No version beyond v1.0.0 is released as of the document date; the develop branch is in active development.
