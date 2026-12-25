---
title: PBMS Versions
type: source
slug: source-gitbook-pbms-versions
sources:
  - gitbook/pbms/versions.md
related: []
tags:
  - pbms
  - versioning
  - changelog
  - helm
  - docker
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 43148b8bda3bd86391b65a3269a30185e6b63fea48c4ee59bc4f86c375a9ea86
source_urls:
  - https://docs.openg2p.org/products/pbms/versions
---
## Origin

GitBook page at `gitbook/pbms/versions.md` in the OpenG2P documentation repo, covering PBMS release history.

## Summary

This page documents the version history of PBMS (Programme and Beneficiary Management System), covering both the current generation (3.x/4.x) and the previous generation (1.x/2.x). The current generation was released in September 2025 as a complete architectural overhaul with an entirely new codebase, incompatible with all prior versions. PBMS is maintained in the single [`OpenG2P/pbms`](https://github.com/OpenG2P/pbms) repository; the `openg2p-pbms` Helm chart and five Docker images (`openg2p-pbms-core`, `-staff-portal-api`, `-bene-portal-api`, `-bg-task-celery-workers`, `-bg-task-celery-beat-producers`) all share the same version. The live changelog is hosted at `openg2p.github.io/versions/pbms/CHANGELOG.html` and tracks `0.0.0-develop.N` pre-release builds only, with no frozen release entry yet.

## Key claims

- PBMS 3.0.0 (Sep 2025) was a complete architectural overhaul with entirely new code — no derivation from 1.x/2.x; the chart is incompatible with previous versions.
- Helm chart 4.0.0 (23-Apr-2026, Docker 3.1.0) introduced Enrolment Cycles and Disbursement Cycles workflow, Approval Queue menu, and consolidated all dependency charts into a single PBMS chart.
- Helm chart 4.0.0 represents a major breaking change from 3.0.0 chart structure, adapted for a new OpenG2P deployment model.
- Previous-generation Helm 2.0.0 (Jan 2025) introduced a major packaging change: single DB/Kafka/OpenSearch instance, entire PBMS installable from one package, incompatible with 1.x charts.
- The Docker image was renamed from `openg2p-pbms-odoo-package` to `openg2p-pbms-core` starting at version 1.2.4 (Jan 2025).
- Previous-generation 1.3.x series (through 1.3.4, Jul 2025) added document encryption, G2P Bridge integration, WebSub-based data sharing, Priority List module, and multiple security enhancements.
- Versioning strategy and CI for Helm and Docker is documented at `../releases/helm-docker-versioning-and-ci/README.md`.
- All OpenG2P component versions are indexed at `openg2p.github.io/versions`.

## Terminology introduced

- **PBMS** — Programme and Beneficiary Management System; the core OpenG2P module for managing social protection programmes and their beneficiaries.
- **Enrolment Cycles / Disbursement Cycles** — workflow concept introduced in Helm 4.0.0 for managing phased programme operations.
- **Approval Queue** — a new menu/workflow object introduced in Helm 4.0.0 for approving cycle transitions.
- **openg2p-pbms-odoo-package** — legacy Docker image name for PBMS core, superseded by `openg2p-pbms-core` from v1.2.4 onward.
- **NullPool** — DB session engine change applied in PBMS background task (celery-beat-producers) in Helm 4.0.0.

## Cross-references

- PBMS Helm chart 4.x deployment details (`deployment/pbms-helm-chart-4.x.md`)
- Helm and Docker Versioning Strategy and CI (`../releases/helm-docker-versioning-and-ci/README.md`)
- OpenG2P component version index at `openg2p.github.io/versions`
- PBMS changelog at `openg2p.github.io/versions/pbms/CHANGELOG.html`
- G2P Bridge integration module (referenced in 1.3.2 and 1.3.3 release notes)

## Notes for synthesis

- The changelog currently only lists `0.0.0-develop.N` builds; there is no frozen release entry yet for the 3.x/4.x generation. Any entity page about the current PBMS generation cannot cite a stable version from the changelog.
- The 3.0.0 / 4.0.0 boundary represents two distinct deployment repositories: `openg2p-pbms-gen2-deployment` (current) vs `openg2p-pbms-deployment` (previous generation). Synthesis of an entity page should distinguish these clearly.
- The source does not describe what changed between Helm 3.0.0 and 4.0.0 at the code level beyond the cycle workflow and menu restructuring — further detail would need to come from the deployment or design docs.

## Links in the source

- [OpenG2P/openg2p-pbms-gen2-deployment/tree/4.0.0](https://github.com/OpenG2P/openg2p-pbms-gen2-deployment/tree/4.0.0)
- [OpenG2P/openg2p-pbms-gen2-deployment/releases/tag/v3.0.0](https://github.com/OpenG2P/openg2p-pbms-gen2-deployment/releases/tag/v3.0.0)
- [OpenG2P/openg2p-pbms-deployment/tree/v1.2.0](https://github.com/OpenG2P/openg2p-pbms-deployment/tree/v1.2.0)
- [OpenG2P/openg2p-pbms-deployment/tree/v1.2.2](https://github.com/OpenG2P/openg2p-pbms-deployment/tree/v1.2.2)
- [OpenG2P/openg2p-pbms-deployment/tree/v1.2.3](https://github.com/OpenG2P/openg2p-pbms-deployment/tree/v1.2.3)
- [OpenG2P/openg2p-pbms-deployment/tree/v2.0.0](https://github.com/OpenG2P/openg2p-pbms-deployment/tree/v2.0.0)
- [OpenG2P/openg2p-pbms-deployment/tree/v2.0.1](https://github.com/OpenG2P/openg2p-pbms-deployment/tree/v2.0.1)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.0.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.0.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.1.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.1.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.2.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.2.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.3.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.3.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.4.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.4.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.5.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.5.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.6.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.6.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.7.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.2.7.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.3.0.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.3.0.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.3.1.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.3.1.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.3.2.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.3.2.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.3.3.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.3.3.txt)
- [OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.3.4.txt](https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/pbms/1.3.4.txt)
- [OpenG2P/openg2p-pbms-docker/tree/3.0/openg2p-pbms-odoo](https://github.com/OpenG2P/openg2p-pbms-docker/tree/3.0/openg2p-pbms-odoo)
