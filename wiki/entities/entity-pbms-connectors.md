---
title: PBMS Connectors
type: entity
slug: entity-pbms-connectors
commit_sha: 7449cbfac3239083c7f6e285cbc9e7b8b2c9bba5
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
  - connectors
  - odoo
  - helm
  - dci
  - farmer
  - household
  - disability
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/7449cbfac3239083c7f6e285cbc9e7b8b2c9bba5/README.md
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/7449cbfac3239083c7f6e285cbc9e7b8b2c9bba5/helm/openg2p-pbms/Chart.yaml
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/7449cbfac3239083c7f6e285cbc9e7b8b2c9bba5/helm/openg2p-pbms/values.yaml
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/7449cbfac3239083c7f6e285cbc9e7b8b2c9bba5/helm/openg2p-pbms/questions.own.yaml
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/7449cbfac3239083c7f6e285cbc9e7b8b2c9bba5/helm/openg2p-pbms/app-readme.md
  - >-
    https://github.com/OpenG2P/pbms-connectors/blob/7449cbfac3239083c7f6e285cbc9e7b8b2c9bba5/odoo/pbms_theme_extension/controllers/web_login.py
input_hash: 76c2bf7b9dd91b47296fb2f42cf0e278747edb8e4022fb12655565ce1da15304
---
## Purpose

`pbms-connectors` is the registry domain extension layer that sits on top of the `pbms` platform. Where `pbms` publishes reusable base images and the `openg2p-pbms-platform` Helm chart, this repo adds the three domain registers (farmer, household, disability), their pluggable transport adapters, and the Odoo addons that model registry types — then publishes the final deployable images and the `openg2p-pbms` Helm chart that operators actually install. It is the last assembly point before a cluster runs PBMS.

## Public surface

This repo does not expose a REST API of its own. Its surface is configuration-driven:

- **Helm values** (`helm/openg2p-pbms/values.yaml`) — the primary operator interface. Each register (`farmer`, `household`, `disability`) gets a `connector` enum (`db` | `dci`) and a `connectionString`. An empty connection string silently disables that register at runtime.
- **Rancher UI questions** (`helm/openg2p-pbms/questions.own.yaml`) — Rancher renders one group per register with two fields (connector selector + password-masked connection string). Full field definitions in `questions.own.yaml`.
- **Registry adapter environment** — the values layer translates `global.registers.*` into `REGISTRY_ADAPTERS_<REGISTER>_CONNECTOR` and `REGISTRY_ADAPTERS_<REGISTER>_CONNECTION_STRING` env vars consumed by both the Celery worker and the staff-api deployments.

The staff-api component exposes HTTP endpoints but these are defined in the upstream `pbms` platform, not here.

## Data model

This repo owns Odoo-side registry models in three addons:

- **`g2p_registry_type_addon`** — defines the `G2PRegistryType` enum that names each supported register. Adding a register requires updating this enum.
- **`g2p_registry_addon`** — the Odoo models for each register domain (farmer, household, disability). The domain models are what Odoo forms and workflows interact with.
- **`pbms_theme_extension`** — UI customisation only; overrides the Odoo web login error message for "Wrong login/password" to surface a less technical string to end users.

The adapter side (`extensions/registry-adapters/`) mirrors the register list as Python computation classes:

- Each register has a `RegistryDB` subclass (sets `model`, `payload`) and a `RegistryDCI` subclass (sets `payload`, `reg_type`, `reg_record_type`, `match_field`, `fields`, `flat()`).
- A `registers.py` file holds the `(DB, DCI)` pair for each register; `_summary.py` holds summaries mixins.

The register list is the single fact that must stay consistent across `G2PRegistryType` (enum), `g2p_registry_type_addon` (Odoo model), `computations/<register>.py` (adapter), `registers.py` (factory pair), `values.yaml` (Helm), and `questions.own.yaml` (Rancher). `test/test_register_config.py` enforces this consistency in CI.

No migration files were included in the structural extraction; for column-level schema detail, read `odoo/g2p_registry_addon/` migrations directly.

## Rationale

The split between `pbms` (platform) and `pbms-connectors` (registry domain) reflects a **reuse boundary**: the platform chart and base images are domain-agnostic; the registry adapters, register enums, and Odoo domain models are programme-specific and change at a different cadence. Keeping them separate lets the platform evolve independently and lets multiple programme deployments override only the domain layer.

The **db / dci connector duality** exists because deployments may query a local PostgreSQL registry database directly (simpler, no network hop) or query a remote registry via the DCI sync/search protocol (federated, standards-compliant). The connection string format encodes the transport choice — a PostgreSQL DSN vs a full HTTP URL — so operators never need to understand the adapter internals; they set two Helm values per register.

The chart having **no templates of its own** is an explicit design choice: all Kubernetes resource definitions live in `openg2p-pbms-platform`. This chart is purely a pinning and overlay vehicle. The side effect is that upgrading platform templates does not require a release of this chart.

## State and lifecycle

There is no runtime state machine in this repo. The operative lifecycle is at **deployment configuration time**: each register transitions from unconfigured (empty connection string) to configured (connector + valid DSN or URL set) when an operator populates the Helm values. Only programs that reference an unconfigured register fail; others are unaffected.

## Dependencies

**Internal (OpenG2P):**
- `pbms` (the platform) — via the `openg2p-pbms-platform` Helm dependency. The base images (`openg2p/openg2p-pbms-*-base`) must match `ARG PBMS_VERSION` in the Dockerfiles. `scripts/bump-pbms-version.sh` updates both together; `test/test_pbms_pin_lockstep.py` enforces the lockstep in CI.
- `openg2p-helm` (Helm index) — the platform chart and published images must both resolve to the same version.

**External:**
- **PostgreSQL** — required when any register uses the `db` connector.
- **DCI Registry Partner API** — required when any register uses the `dci` connector; the full search URL (`/dci/registry/sync/search`) is supplied as the connection string.
- **Keycloak** — `global.keycloakBaseUrl` is a required Helm value for SSO; provided by the platform chart but referenced at install time.

## Cross-layer flows

- PBMS querying a remote register via the DCI sync/search protocol (Celery worker or staff-api → `extensions/registry-adapters/` DCI computation → DCI registry Partner API) — no flow page exists yet.
- PBMS querying a local register via direct DB (Celery worker or staff-api → `extensions/registry-adapters/` DB computation → PostgreSQL) — no flow page exists yet.

## Deployment shape

One Helm chart (`openg2p-pbms`) installs three application images:

| Image | Process |
|---|---|
| `openg2p-pbms-odoo` | Odoo web server |
| `openg2p-pbms-celery` | Celery worker (`CELERY_APP=worker`) and Celery beat (`CELERY_APP=beat`) — two Deployments, same image |
| `openg2p-pbms-staff-api` | FastAPI staff portal backend |

The `openg2p-pbms-celery` image is shared across the worker and beat deployments; the platform chart sets `CELERY_APP` on each. The beneficiary portal API stays on the platform image and is not overridden here.

The `registryAdapterEnv` YAML anchor in `values.yaml` is shared between `celeryWorkers.envVars` and `staffPortalApi.envVars` to keep registry config consistent across both consumers.

**Version note:** `openg2p-pbms` chart versions ≤ 3.0.0 and `4.0.0-develop` are a legacy chart with its own templates whose values are not under `pbms.`. Do not upgrade those installs in place. New releases should be cut on a line above 4.0 (e.g. branch `4.1`, tag `4.1.0`).

See `helm/openg2p-pbms/` for the full chart; `helm/openg2p-pbms/values.yaml` is the canonical config surface.

## Where to read deeper

- `raw/repos/pbms-connectors/README.md` — authoritative overview including the add-a-register procedure and versioning matrix.
- `raw/repos/pbms-connectors/helm/openg2p-pbms/values.yaml` — full connector configuration surface with inline comments on each register and env var.
- `raw/repos/pbms-connectors/helm/openg2p-pbms/questions.own.yaml` — Rancher UI field definitions and connection string format documentation.
- `raw/repos/pbms-connectors/helm/openg2p-pbms/Chart.yaml` — platform dependency pin, lockstep note, and version handling scheme.
- `extensions/registry-adapters/` (not extracted) — registry factory, `computations/<register>.py`, and `registers.py`; this is where the DCI and DB adapter logic lives.
