---
title: Farmer Registry
type: entity
slug: entity-farmer-registry
commit_sha: 03eb3cad247750a8f7881beefb88105ebde0c9bd
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/_validate.tpl
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/db-seed/job.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/iam-register/job.yaml
related:
  - entity-awe
tags:
  - registry
  - agriculture
  - farmer
  - openg2p
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/iam-register/job.yaml
---
## Purpose

The Farmer Registry is a domain-specific beneficiary registry for agricultural populations, built on the OpenG2P Registry platform. It manages structured records about farmers, their households, land holdings, crops, livestock, and farm inputs, and issues structured farmer IDs via an embedded ID generator. It serves three distinct audiences: government staff managing farmer data (Staff Portal), registered partner programs querying farmer data under DCI conventions (Partner API), and farmers themselves accessing their own records (Beneficiary Portal API). Within the OpenG2P stack it acts as the authoritative data owner for farmer identities and agricultural attributes, enforcing partner signature verification and consent-scoped field clamping before releasing data to external consumers.

## Public surface

Three HTTP APIs are exposed, each as an independently deployable workload:

- **Staff Portal API** — staff-facing management surface. Handles farmer record management, configuration, change-request workflow, and AWE (approval) integration. Gated by Keycloak OIDC; registers its roles and permissions into OpenG2P IAM at deploy time via a hook job. No OpenAPI spec was present in the ingested files.
- **Partner API** — DCI-envelope API for external programs. Requests are signature-verified against Partner Management public keys (fail-closed by default; `global.partnerSignatureValidationEnabled` controls this). Responses are field-clamped to consented scope via the Consent Manager (fail-closed by default; `global.consentEnforcementEnabled` controls this). The partner key verification backend is operator-switchable: `partner-mgmt` (recommended), `keymanager` (legacy MOSIP Keymanager), or `local` (seeded test keys).
- **Beneficiary Portal API** — farmer self-service surface; allows enrolled individuals to access their own records.

All three are exposed via Istio Gateway + VirtualService and answer `/ping` for readiness gating. The security defaults on the Partner API are explicitly fail-closed — disabling signature validation or consent enforcement is an intentional operator act, not an opt-in default.

## Data model

The registry owns a primary PostgreSQL database and reads geo reference data from a separate `masterDataDB` (a commons-services release; the registry holds credentials but does not own that schema). Core domain objects are inferred from the db-seed job's sample-data and env-var surface:

- **Farmers** — the primary registry subject; carry a profile image (stored in MinIO) and a generated farmer ID
- **Households** — grouping unit; farmers participate via a membership table
- **Lands** — land parcels associated with a farmer or household
- **Crops / Livestock / Farm inputs** — agricultural activity records per farmer
- **Geo reference data** — location hierarchies (district, block, village etc.), loaded from the master-data DB, not owned here

AWE stores its own workflow state in a separate `aweDB`; the db-seed job seeds the AWE callback HMAC secret there when AWE is enabled. Migration files and full column-level schema are not in the ingested sources — see the Python application source for migrations.

## Rationale

**Chart self-sufficiency.** The Farmer Registry was originally a thin wrapper over the `openg2p-registry` base chart, importing its templates as a dependency. That approach was abandoned and the base chart's templates are now inlined directly. This lets the farmer-specific deployment shape diverge from the generic registry without waiting for base-chart releases.

**AWE unbundling.** AWE is no longer a sub-chart dependency. The `Chart.yaml` comment states it is "installed once per environment by commons-services" — meaning all registry instances in an environment share one AWE deployment, reducing resource cost and centralising workflow configuration. The tradeoff is a deployment-order dependency: AWE must be reachable before the db-seed job can seed the AWE callback secret.

**AWE HMAC secret as a dedicated hook.** The callback HMAC secret was previously minted by abusing a `postgres-init.databases` entry — a hack to get a random value generated. This caused two bugs under Helm 4: duplicate Job names (two entries with the same DB name produce identical Job names, which fail under server-side apply), and postgres-init's idempotent `ALTER USER … WITH PASSWORD` overwriting the registry DB user's password with the HMAC value. The fix moves HMAC secret generation into a dedicated pre-install/pre-upgrade hook Secret with `resource-policy: keep`.

**Release name cap of 18 characters.** The `_validate.tpl` guard enforces this at install time. The constraint comes from Kubernetes' 63-character limit on label values applied to the auto-injected `batch.kubernetes.io/job-name` label on postgres-init Job pods — which embed the release name twice in their generated names, leaving only 18 characters of budget.

## State and lifecycle

Farmer records pass through a change-request workflow managed by the Staff Portal API. When AWE integration is enabled, multi-step approval flows run through the shared AWE instance with HMAC-signed webhook callbacks back to the staff-portal-api. Specific record states (draft, pending approval, active, rejected, etc.) are managed in application code not present in the ingested files.

The Celery pair (beat producer + worker) handles asynchronous processing. The beat producer emits scheduled tasks; the worker consumes them via Redis. Both workloads are stateless; Redis carries the queue state.

The db-seed Helm hook job enforces a two-stage startup sequence: (1) wait for PostgreSQL to be reachable, then (2) wait for each enabled application pod to pass its `/ping` health check before running SQL seed scripts. This ensures application-created tables exist before seeding.

The iam-register hook registers this registry instance with OpenG2P IAM (roles, permissions, application tile) at post-install/post-upgrade time. It runs after `keycloak-init` (which provisions the per-release OIDC client) and retries both token acquisition and the registration POST to tolerate race conditions during bring-up.

## Dependencies

**Internal (OpenG2P):**
- [[entity-awe]] — shared Adaptive Workflow Engine for approval flows; consumed from a commons-services deployment, not bundled
- Consent Manager — validates data access scope before Partner API responses; entity-consent-manager — no entity page exists yet
- Partner Management — source of partner public keys for DCI signature verification; referenced via `global.partnerManagementApiUrl`
- OpenG2P IAM service — OIDC token issuer and application/permission registry; this chart self-registers at install time
- openg2p-id-generator — generates structured farmer IDs; bundled as a Helm sub-chart (`idgenerator` alias, version `0.0.0-develop.42` from GitLab packages)

**External:**
- PostgreSQL — primary registry DB (schema owned here) and master-data DB (geo reference, separate commons release, read-only for this registry)
- Redis 19.6.4 — Celery broker, bundled as a Helm sub-chart dependency
- MinIO — S3-compatible object storage for farmer profile images and Jinja document templates; accessed via `global.minioHost`
- Keycloak — OIDC provider; `keycloak-init` sub-chart provisions the per-release client and client secret at install time

## Cross-layer flows

No flow pages exist yet for farmer-specific flows. Flows worth documenting:

- DCI partner search — Partner API → signature verify (Partner Management) → consent field clamp (Consent Manager) → DB query → DCI-envelope response — no flow page exists yet
- Change request with AWE approval — Staff Portal API → AWE workflow → HMAC-signed webhook callback → record state update — no flow page exists yet
- Celery async task processing — beat producer → Redis → worker → DB write — no flow page exists yet

## Deployment shape

Six running workloads: `staff-portal-api`, `staff-portal-ui`, `partner-api`, `bene-portal-api`, `celery-beat-producer`, `celery-worker`. Three Helm hook jobs: `db-seed` (post-install/upgrade, hook-weight 10), `iam-register` (post-install/upgrade, hook-weight 20), and `keycloak-init` (sub-chart, runs before the above). All HTTP workloads are fronted by Istio Gateway + VirtualService.

Data stores per deployment: one primary PostgreSQL database, one shared master-data DB (read-only), one AWE DB (seeded here if AWE enabled), Redis (Celery broker). MinIO and AWE are shared commons-services resources, not provisioned by this chart.

Config surface is large: ~20 `global.*` values govern hostnames, security posture toggles, MinIO and AWE coordinates, and DB credentials. See `helm/openg2p-farmer-registry/questions.yaml` for the full Rancher question catalogue with descriptions.

Release name hard cap: 18 characters, enforced at `helm install` time by `templates/_validate.tpl`.

## Where to read deeper

- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml` — chart lineage, sub-chart versions, AWE-unbundling rationale, version derivation from git
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml` — complete operator config surface with descriptions (security toggles, MinIO, AWE, db-seed flags)
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/_validate.tpl` — release name constraint with full derivation in comments
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml` — HMAC secret approach and the two bugs it replaced
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/db-seed/job.yaml` — domain objects (inferred from sample data), db-seed startup sequencing
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/iam-register/job.yaml` — IAM self-registration flow and retry logic
- Python application source (not ingested) — OpenAPI specs, DB migrations, Celery task definitions, change-request state machines
