---
title: AWE Versions
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-versions
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/versions.md
related:
  - concept-openg2p-deployment
  - entity-awe
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - awe
  - approval-workflow-engine
  - versions
  - release-history
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 68c76de06c25091b21d83a88b456b54d2132038539cb50100beaeb9d09955a51
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/versions.md`, part of the OpenG2P platform services documentation for the Approval Workflow Engine (AWE).

## Summary

This page documents the version history of the OpenG2P Approval Workflow Engine (AWE). All AWE artefacts — source code, Docker images, and the Helm chart — are co-located in a single repository (`OpenG2P/awe`). The first and only tagged release is v1.0.0 (19-Jun-2026), which introduced multi-stage approval with versioned policies, Keycloak-native approver resolution, signed webhook callbacks, an admin UI, and a Helm chart. The `develop` branch carries the `0.0.0-develop` chart version and `develop`-tagged Docker images for ongoing work. AWE is deployed per caller module, meaning each integrating product (Registry, PBMS, etc.) gets its own isolated deployment with its own database and Keycloak clients.

## Key claims

- AWE source code, Helm chart, and Docker images all live in the single repository `github.com/OpenG2P/awe`.
- On the `develop` branch, the Helm chart version is `0.0.0-develop` and Docker images are tagged `develop`.
- Tagged releases carry semantic versions on the git tag and all published artefacts.
- v1.0.0 (19-Jun-2026) is the first tagged release; it includes multi-stage approval, versioned policies, Keycloak-native approver resolution, signed webhook callbacks, an admin UI, and a Helm chart.
- Registry is identified as the first caller integration for v1.0.0.
- AWE is deployed per caller module (e.g., `registry-awe` for Registry, `pbms-awe` for PBMS).
- Each per-caller AWE deployment has its own database, Keycloak clients, and Helm release name.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the OpenG2P platform service for multi-stage approval workflows.
- **Caller module** — the integrating OpenG2P product (e.g., Registry, PBMS) that deploys its own instance of AWE.
- **Versioned policies** — AWE feature introduced in v1.0.0; approval policies are versioned artefacts.
- **Keycloak-native approver resolution** — AWE resolves approvers directly from Keycloak rather than maintaining its own user directory.
- **Signed webhook callbacks** — AWE v1.0.0 delivers approval outcomes to callers via cryptographically signed webhook callbacks.
- **`0.0.0-develop`** — the Helm chart version string used on the develop branch.

## Cross-references

- OpenG2P Approval Workflow Engine (AWE) repository (`github.com/OpenG2P/awe`)
- Registry (first caller integration for AWE v1.0.0)
- PBMS (cited as another caller module with its own AWE deployment)
- Keycloak (used for approver resolution and Keycloak clients per deployment)
- AWE Integration with Registry page (`integration-with-registry.md`)
- AWE v1.0.0 release notes (`releases/v1.0.0.md`)

## Notes for synthesis

- The per-caller deployment model (isolated DB, Keycloak clients, Helm release per module) is architecturally significant and should be captured on any AWE entity page — it implies AWE is not a shared singleton service.
- Only one release (v1.0.0) exists as of the source date; synthesis should flag this page for update once additional releases are published.
- The source references an `integration-with-registry.md` sibling page that likely contains richer integration design detail — that page should be ingested for the entity synthesis pass.
