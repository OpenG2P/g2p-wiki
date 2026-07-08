---
title: PBMS Versions
type: source
slug: source-gitbook-pbms-versions
sources:
  - gitbook/pbms/versions.md
related:
  - concept-openg2p-deployment
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - pbms
  - versioning
  - helm
  - docker
  - release-history
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: b2e389f4d536c542683378464f16bb8308b4381bdf96f628dc3a0b2e0cdf46fa
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/versions'
---
## Origin

GitBook page at `gitbook/pbms/versions.md` documenting the release history and versioning scheme for the Программа Benefits Management System (PBMS).

## Summary

PBMS uses branch-based versioning out of the single `OpenG2P/pbms` repository. The `develop` branch publishes Helm charts as `0.0.0-develop.<run-number>` and Docker images tagged `develop`; release branches `N.N` publish `N.N.0-develop.<run-number>`; frozen tags `N.N.N` publish `N.N.N`. As of April 2026, the current generation is Helm chart 4.0.0 paired with five Docker images at v3.1.0. Version 3.0.0 (September 2025) was a complete architectural overhaul with an entirely new codebase incompatible with all prior versions. A previous generation used separate deployment repositories and a legacy `openg2p-pbms-odoo-package` Docker image, with Helm charts up to 2.0.1 and Docker tags through 1.3.4 (July 2025).

## Key claims

- PBMS is now developed in a single repository (`OpenG2P/pbms`) using branch-based versioning.
- Five Docker images compose the current PBMS runtime: `openg2p-pbms-core`, `-staff-portal-api`, `-bene-portal-api`, `-bg-task-celery-workers`, `-bg-task-celery-beat-producers`.
- Helm chart 4.0.0 (23-Apr-2026) introduced major breaking changes adapting to a new OpenG2P deployment model, consolidating dependency charts into a single PBMS chart.
- Helm chart 4.0.0 introduced Enrolment Cycles and Disbursement Cycles workflows, a split Program Configurations/Operations menu, and an Approval Queue.
- Helm chart 3.0.0 (18-Sep-2025) was declared a complete overhaul with an entirely new codebase; the chart is incompatible with all previous versions.
- Previous-generation Helm charts (1.x–2.x) lived in `openg2p-pbms-deployment`; Helm 2.0.0 was a major incompatible change consolidating DB, Kafka, and OpenSearch into a single package.
- Legacy Docker was named `openg2p-pbms-odoo-package`; starting at tag 1.2.4 it was renamed `openg2p-pbms-core`.
- Previous-generation Docker tags ran from 1.2.0 (Oct 2024) through 1.3.4 (Jul 2025), with 3.0.0 marking the architectural break.
- Notable previous-generation features added include: document encryption (1.3.0), G2P Bridge integration (1.3.2/1.3.3), Priority List module (1.3.0/1.3.3), WebSub-based data share (1.3.0), and background ODK import (1.2.3).

## Terminology introduced

- **PBMS** — Program Benefits Management System; the OpenG2P module managing program enrolment, entitlements, and disbursements.
- **Enrolment Cycle / Disbursement Cycle** — workflow concept introduced in Helm 4.0.0 for managing program operation phases.
- **Approval Queue** — new menu concept in Helm 4.0.0 supporting workflow-based approvals.
- **Previous Generation** — the pre-3.0.0 PBMS codebase, built on Odoo, deployed via `openg2p-pbms-deployment` and `openg2p-pbms-gen2-deployment` repos.
- **G2P Bridge integration module** — integration layer added in 1.3.2/1.3.3 linking PBMS to G2P Bridge.
- **NullPool** — DB connection mode change made in PBMS BG task workers in Helm 4.0.0.

## Cross-references

- PBMS deployment repository (`openg2p-pbms-gen2-deployment`) for Helm chart releases
- PBMS repository (`OpenG2P/pbms`) for current generation source
- Docker Hub images: `openg2p-pbms-core`, `openg2p-pbms-staff-portal-api`, `openg2p-pbms-bene-portal-api`, `openg2p-pbms-bg-task-celery-workers`, `openg2p-pbms-bg-task-celery-beat-producers`
- OpenG2P packaging repository (`openg2p-packaging`) for previous-generation Docker build manifests
- PBMS Helm chart 4.x documentation (`deployment/pbms-helm-chart-4.x.md`)

## Notes for synthesis

- The 3.0.0 / Helm 3.0.0 boundary (Sep 2025) is a hard architectural break — any entity page for PBMS should clearly distinguish pre-3.0 and post-3.0 architecture rather than treating them as an evolutionary continuum.
- The source does not list Docker images for Helm 3.0.0 (the table row for 3.0.0 has empty runtime cells), so the exact image tags for that release are unknown from this source alone.
- The Helm 4.0.0 entry mentions a `bene-portal-api` image in the prose hint but the release table only lists four images explicitly; the prose hint is authoritative for the five-image split.
- Previous-generation versioning used two separate deployment repos (`openg2p-pbms-deployment` for 1.x/2.x, `openg2p-pbms-gen2-deployment` for 3.x/4.x), which may cause confusion when tracing deployment artifacts.
