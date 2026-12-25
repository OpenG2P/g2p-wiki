---
title: PBMS Repository Structure
type: source
slug: source-gitbook-pbms-developer-zone-repositories
sources:
  - gitbook/pbms/developer-zone/repositories.md
related:
  - entity-g2p-bridge
  - entity-national-social-registry
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-openg2p-odoo-commons
  - entity-pbms
tags:
  - pbms
  - repositories
  - monorepo
  - architecture
  - odoo
  - celery
  - fastapi
  - helm
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: fd411fed30d3c14a33ae6c62252f969894a14c266f03cc93a36ac021395004f7
source_urls:
  - https://docs.openg2p.org/products/pbms/developer-zone/repositories
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/repositories.md`, documenting the code organisation of the Program and Benefit Management System (PBMS).

## Summary

PBMS is developed as a single consolidated monorepo at [`OpenG2P/pbms`](https://github.com/OpenG2P/pbms). The repository contains six top-level folders covering the Odoo application layer, the decoupled asynchronous eligibility and entitlement engine (Celery), FastAPI portal services, Docker packaging, and a Helm chart. PBMS also consumes four external OpenG2P shared libraries and services as dependencies. A prior multi-repo structure was consolidated into this single repository; the legacy repositories are being archived.

## Key claims

- PBMS lives in a single monorepo: `github.com/OpenG2P/pbms`.
- `odoo/` contains the main Odoo application: benefit program definition, benefit codes, geographies, service providers, rules and cycles, and beneficiary-list creation; it includes core modules, extension modules, and bundled community addons.
- `core/` contains the decoupled eligibility and entitlement engine: Celery Beat Producers and Celery Workers handling all async processing (beneficiary lists, entitlements, summaries, disbursement envelopes and batches), plus shared PBMS and background-task data models.
- `extensions/` holds registry adapter extensions for the background-task engine, including registry models and APIs backing eligibility and entitlement summary views.
- `apis/` contains the FastAPI portal services: Beneficiary (self-service) Portal API and Staff Portal API.
- `docker/` holds Dockerfiles building PBMS runtime images (Odoo, two Celery runtimes, portal APIs) from local source.
- `deployment/` contains the single Helm chart (`openg2p-pbms`) that installs and runs all of PBMS.
- Four external OpenG2P repositories are consumed as dependencies: `openg2p-fastapi-common` (shared FastAPI base libraries), `openg2p-odoo-commons` (shared Odoo addons baked into the Odoo image), `g2p-bridge` (G2P Bridge data models and downstream disbursement recipient), and `openg2p-helm` (Helm chart hosting).
- At runtime, PBMS depends on shared OpenG2P commons services (PostgreSQL, Keycloak, MinIO, Keymanager, mail) deployed separately, and reads from a Social Registry (e.g., `national-social-registry`).
- PBMS was previously developed across multiple separate repositories that have since been consolidated; those repositories are being archived.

## Terminology introduced

- **PBMS** — Program and Benefit Management System; the consolidated monorepo for all benefit programme management functionality.
- **Celery Beat Producers** — scheduled task producers within the `core/` engine that trigger async processing jobs.
- **Celery Workers** — background task executors in `core/` performing eligibility, entitlement, summary, disbursement envelope, and batch processing.
- **Beneficiary Portal API** — self-service FastAPI service in `apis/` for beneficiaries.
- **Staff Portal API** — internal FastAPI service in `apis/` for programme staff.
- **openg2p-pbms** — the name of the single Helm chart that deploys all PBMS components.
- **Pre-consolidation repositories** — the legacy set of separate PBMS repos, now archived.

## Cross-references

- OpenG2P/pbms monorepo
- openg2p-fastapi-common (shared FastAPI libraries)
- openg2p-odoo-commons (shared Odoo addons)
- g2p-bridge (disbursement downstream component)
- openg2p-helm (Helm chart repository)
- Social Registry / national-social-registry
- Keycloak, MinIO, Keymanager (shared commons services)
- G2P Bridge (data models consumed by Celery workers)

## Notes for synthesis

- The split between `odoo/` (synchronous Odoo app) and `core/` (async Celery engine) is architecturally significant — the entity page for PBMS should call out this two-tier design as a rationale decision.
- `extensions/` appears in both the main folder description and as a sub-path under `odoo/extensions/`; the source uses `extensions/` at root level as a separate folder for background-task engine adapters, while `odoo/extensions/` is a subfolder of the Odoo app. These are distinct and should not be conflated.
- The runtime dependency on Social Registry is noted but not detailed here; the nature of the read relationship (what data is read, how, and when) is not described in this source.
- The archive reference points to `../../products/pbms/_archive/pre-consolidation-repositories.md` — that document may contain additional historical context worth ingesting separately.

## Links in the source

- [national-social-registry](https://github.com/OpenG2P/national-social-registry)
- [OpenG2P/openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
- [OpenG2P/openg2p-odoo-commons](https://github.com/OpenG2P/openg2p-odoo-commons)
- [OpenG2P/g2p-bridge](https://github.com/OpenG2P/g2p-bridge)
- [OpenG2P/openg2p-helm](https://github.com/OpenG2P/openg2p-helm)
