---
title: PBMS Connectors — Registry Domain Extensions for PBMS
type: entity
slug: entity-pbms-connectors
commit_sha: fc31d49ca903ac20dbf759f6d8da031491c4b43e
sources:
  - raw/repos/pbms-connectors/README.md
  - raw/repos/pbms-connectors/helm/openg2p-pbms/Chart.yaml
  - raw/repos/pbms-connectors/helm/openg2p-pbms/values.yaml
  - raw/repos/pbms-connectors/helm/openg2p-pbms/questions.own.yaml
  - raw/repos/pbms-connectors/helm/openg2p-pbms/app-readme.md
  - raw/repos/pbms-connectors/odoo/pbms_theme_extension/controllers/web_login.py
related: []
tags:
  - pbms
  - registry
  - dci
  - odoo
  - helm
  - connectors
  - adapters
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/fc31d49ca903ac20dbf759f6d8da031491c4b43e/README.md
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/fc31d49ca903ac20dbf759f6d8da031491c4b43e/helm/openg2p-pbms/Chart.yaml
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/fc31d49ca903ac20dbf759f6d8da031491c4b43e/helm/openg2p-pbms/values.yaml
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/fc31d49ca903ac20dbf759f6d8da031491c4b43e/helm/openg2p-pbms/questions.own.yaml
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/fc31d49ca903ac20dbf759f6d8da031491c4b43e/helm/openg2p-pbms/app-readme.md
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/fc31d49ca903ac20dbf759f6d8da031491c4b43e/odoo/pbms_theme_extension/controllers/web_login.py
input_hash: 5e4ed6550e1361e77dda6a75f318aed8a12a0d52d3a8ff01a8182e0520e2f893
---
## Purpose

`pbms-connectors` is the registry-aware domain overlay for the PBMS (Programme & Beneficiary Management System) platform. The base `pbms` platform is generic; this repo adds the layer that knows about concrete registry populations — farmers, households, persons with disabilities — and how to query them. It owns the registry adapter factory (supporting both direct PostgreSQL and DCI-protocol transports), the Odoo addons that model registry types within the case management UI, and the thin Docker images and Helm chart that a production cluster actually installs. In OpenG2P terms, this is the boundary where "beneficiary management" meets "social registry".

## Public surface

This repo does not expose its own HTTP API surface. Its runtime interface is entirely configuration-driven:

- **Registry adapter factory** (`extensions/registry-adapters/`) — Python code consumed by the Celery worker and staff API. Each register is selected via two environment variables: `REGISTRY_ADAPTERS_<REGISTER>_CONNECTOR` (`db` or `dci`) and `REGISTRY_ADAPTERS_<REGISTER>_CONNECTION_STRING`. The factory instantiates either a DB adapter (direct PostgreSQL query) or a DCI adapter (HTTP POST to a `sync/search` endpoint following the DCI envelope protocol).
- **Three Docker images** — `openg2p-pbms-odoo`, `openg2p-pbms-celery`, `openg2p-pbms-staff-api`. All are `FROM openg2p/openg2p-pbms-*-base` thin extensions; the base images come from the `pbms` platform repo.
- **One Helm chart** — `openg2p/openg2p-pbms`. It has no Kubernetes templates of its own; it is purely an overlay that pins the three images above and passes `registryAdapterEnv` configuration into the platform chart's deployments.
- **Odoo addons** — `pbms_theme_extension`, `g2p_registry_type_addon`, `g2p_registry_addon` — installed into the Odoo image, extending the case management UI with registry type models and UI chrome.

The DCI transport is notable: it sends `receiver_id` (from `global.dciReceiverId`, default `REGISTRY`) and validates that the response `sender_id` matches. The corresponding registry public key must be pre-registered in Partner Management as `PARTNER_<receiver_id>`. This is a lightweight mutual identity check, not full OAuth.

See [`helm/openg2p-pbms/values.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/values.yaml) for the full `registryAdapterEnv` block and `questions.own.yaml` for the Rancher UI groupings.

## Data model

This repo does not own a database schema. The DB connector reads from an external registry PostgreSQL database; the DCI connector reads from a remote registry service. The register-level data shape lives in `extensions/registry-adapters/computations/`, where each register (farmer, household, disability) has two classes:

- `RegistryDB` subclass — sets `model` (the ORM model name) and `payload` (fields to fetch)
- `RegistryDCI` subclass — sets `reg_type`, `reg_record_type`, `match_field`, `fields`, and a `flat()` method that maps DCI response structure to PBMS fields

The canonical register enumeration lives in two places that must stay in sync: `extensions/registry-adapters/.../models/enum.py` (Python) and `odoo/g2p_registry_type_addon/models/registry_type.py` (Odoo). `test/test_register_config.py` enforces this.

## Rationale

**Why split from pbms?** The `pbms` platform is reusable across different registry topologies. The connector logic is domain- and country-specific (which registers exist, what fields to pull, which transport to use). Keeping them separate allows the platform to be versioned and published independently, with connectors as an overlay.

**Why an overlay Helm chart with no templates?** The pattern of a "no-template" chart that only pins images and injects env vars is a deliberate simplicity choice. All Kubernetes resource definitions live in `openg2p-pbms-platform`; this chart's job is only to publish the right image tags and configuration for a given registry topology. The platform chart can evolve independently.

**Why db vs dci as a per-register choice?** Different deployments may federate some registers from external systems (e.g., a national disability registry exposed via DCI) while keeping others local (a farmer registry managed in-country). The per-register connector choice makes this hybrid topology explicit and configurable without code changes.

**Lockstep pin enforcement:** The `openg2p-pbms-platform` chart version in `Chart.yaml` and the `ARG PBMS_VERSION` in each Dockerfile must always match. `scripts/bump-pbms-version.sh` updates both atomically, and `test/test_pbms_pin_lockstep.py` fails CI if they diverge. This prevents image/chart version mismatch in production.

## State and lifecycle

No owned state machines. The repo participates in register lookup calls that are synchronous and stateless from its perspective. The only lifecycle-bearing artefact is the register configuration itself: `unconfigured` (empty connection string) → `configured` (connector + connection string set), which gates whether programs on that register can run.

## Dependencies

**Internal (OpenG2P):**
- `pbms` platform — base Docker images and `openg2p-pbms-platform` Helm chart; this repo's images and chart both pin to the same platform version
- Partner Management service — must hold the DCI registry public key as `PARTNER_<dciReceiverId>` for DCI transport to pass sender validation

**External:**
- PostgreSQL — target of the `db` connector; connection string per register
- DCI registry service — target of the `dci` connector; must expose the `sync/search` endpoint following the DCI envelope protocol
- Odoo — runtime for the three `odoo/` addons; version governed by the base image pin

## Cross-layer flows

- DCI registry lookup during beneficiary eligibility check (Celery worker → `RegistryDCI` → external DCI sync/search endpoint → PBMS program) — no flow page exists yet
- DB registry lookup during beneficiary enrollment (staff API or Celery → `RegistryDB` → registry PostgreSQL) — no flow page exists yet

## Deployment shape

One Helm chart installs four runtime components (all defined in the platform chart's templates; this chart only sets images and env):

| Component | Image | Notes |
|---|---|---|
| Odoo | `openg2p-pbms-odoo` | Carries registry type addons |
| Celery worker | `openg2p-pbms-celery` | `CELERY_APP=worker`; reads `REGISTRY_ADAPTERS_*` env |
| Celery beat | `openg2p-pbms-celery` | `CELERY_APP=beat`; same image, different process |
| Staff portal API | `openg2p-pbms-staff-api` | Reads `REGISTRY_ADAPTERS_*` env |

Minimal install requires only `--set global.keycloakBaseUrl=...`. Registry connector configuration is set per register under `global.registers.<register>.*`. Rancher UI surfaces these as grouped questions via `questions.own.yaml`.

Versioning follows a four-tier scheme (develop → RC branch → tag → release); `0.0.0-develop` is an unpublished placeholder and will not resolve until pinned. Legacy `openg2p-pbms` chart versions ≤ `4.0.0-develop` have a different values structure (`pbms.` prefix is absent) and must not be upgraded in-place.

## Where to read deeper

- `README.md` — authoritative guide to adding a new register (5-step checklist)
- [`helm/openg2p-pbms/values.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/values.yaml) — full `registryAdapterEnv` block and register defaults
- [`helm/openg2p-pbms/questions.own.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/questions.own.yaml) — Rancher UI question groups and connection string format examples per connector type
- [`helm/openg2p-pbms/Chart.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/Chart.yaml) — platform dependency pin and versioning annotations
- `extensions/registry-adapters/computations/farmer.py` — reference implementation for a register computation class (DB and DCI pair)
- `test/test_register_config.py` — CI enforcement that enum, computations, helm values, and Rancher questions stay in sync across all registers
- `test/test_pbms_pin_lockstep.py` — CI enforcement of Dockerfile / Chart.yaml version lockstep
