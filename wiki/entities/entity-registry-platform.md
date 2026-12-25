---
title: OpenG2P Registry Platform
type: entity
slug: entity-registry-platform
commit_sha: 561566608cbbbc4845d7e51330b3df05c1809821
sources:
  - raw/repos/registry-platform/apis/docs/openapi/openapi-agent-portal.json
  - raw/repos/registry-platform/apis/docs/openapi/openapi-bene-portal.json
  - raw/repos/registry-platform/apis/docs/openapi/openapi-partner.json
  - raw/repos/registry-platform/apis/docs/openapi/openapi-staff-portal.json
  - raw/repos/registry-platform/helm/openg2p-registry/Chart.yaml
  - raw/repos/registry-platform/helm/openg2p-registry/questions.yaml
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/files/iam-registration/agent-payload.json
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/files/iam-registration/payload.json
  - raw/repos/registry-platform/helm/openg2p-registry/templates/_helpers.tpl
  - raw/repos/registry-platform/helm/openg2p-registry/templates/_validate.tpl
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/templates/activity-samples/job.yaml
related: []
tags:
  - registry
  - platform
  - gen2
  - verifiable-credentials
  - dci
  - partner-api
  - helm
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/apis/docs/openapi/openapi-agent-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/apis/docs/openapi/openapi-bene-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/apis/docs/openapi/openapi-partner.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/apis/docs/openapi/openapi-staff-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/files/iam-registration/agent-payload.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/files/iam-registration/payload.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/templates/_helpers.tpl
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/templates/activity-samples/job.yaml
input_hash: f160e8035b0c6e426e1923d19a4c583ad5219c13311ba2964b9c6d4753907f34
---
## Purpose

The registry-platform is the Gen2 core of OpenG2P's registry layer. It is not a single application but a *platform kit*: a set of Python-based API services, shared libraries, and a canonical Helm chart from which any OpenG2P registry (social, farmer, customer, or custom) is instantiated by supplying a values overlay. The platform owns the staff-facing portal, the external partner integration surface, a beneficiary self-service portal, and an agent-counter VC issuance portal. It is the source of truth for how a registry is configured, how records flow in through partners or staff, and how credentials are issued to beneficiaries against those records.

## Public surface

Four distinct API surfaces are deployed from this platform, each with its own OpenAPI spec.

**Staff Portal API** (`openapi-staff-portal.json`) — ~50 POST endpoints across 9 controller groups: registry-config, data-model, ingestion-config, ingestion-data, documents, change-requests-core-data, completion-score, attributes, intake-form-data. All endpoints are gated by `iam_core` permission decorators using `<resource>:<action>` strings. There are no GET endpoints — the surface is RPC-shaped, not REST. Notable:
- `POST /registry-config/get_number_of_requests_pending` — a live dashboard counter; exposes the pending change-request queue depth to the staff UI without opening the full change-request list.

**Partner API** (`openapi-partner.json`) — Two operational endpoints plus a health check:
- `POST /partner/ingest_data?data_model=` — entry point for external system data push; dispatches to the right ingestion pipeline by the `data_model` query param. Partner identity is validated via signature verification against Partner Management (toggleable at deploy time).
- `POST /dci/registry/sync/search` — synchronous DCI-protocol search. The request and response are both DCI signed envelopes (`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`), not standard CRUD. Responses are filtered through the Consent Manager before data leaves the system.

**Beneficiary Portal API** (`openapi-bene-portal.json`) — Small RPC surface (~3 operational endpoints) letting a logged-in beneficiary discover which registers they appear in and retrieve their own record sections. Disabled by default.

**Agent Portal API** (`openapi-agent-portal.json`) — VC issuance surface for agents operating a counter. Endpoints implement a polling workflow: `get_vc_types` → `lookup_beneficiary` → `start_authentication` → `get_authentication_status` → (issue). The agent authenticates via the Keycloak `agent` realm; the beneficiary authenticates independently through eSignet before any credential is emitted.

Full path lists: see the four OpenAPI spec files listed in `Where to read deeper`.

## Data model

No migration files were present in the structural snapshot; the following is inferred from the API surface and Helm chart configuration.

The platform organises data around **registers** — a register is a named list (e.g., "Farmer Register") within a registry deployment. Multiple registers can exist in one deployment. The data model groups are:

- **Registry Configuration** — deployment-level settings (enabled registers, approval policies, form layouts). The `registryVariant` value in Helm determines which configuration set is seeded at install.
- **Data Models** — schema definitions describing what fields a record in a given register can carry. Drives the ingestion dispatch logic.
- **Ingestion Config / Data** — ETL pipeline configuration and the raw inbound records before they are merged into the master register.
- **Documents** — files attached to records; backed by object storage (Garage/S3).
- **Change Requests** — staff-submitted edits awaiting approval. The pending count is surfaced to the dashboard. These feed the AWE approval workflow.
- **Completion Scores** — a data-quality metric per record, computed after ingestion.
- **Attributes** — dynamic field extensions beyond the base schema.
- **Intake Form Data** — form submissions from beneficiaries or agents, prior to record creation.
- **Credential Type Catalogue** — pushed to Inji Certify at deploy time by the `agent-vc-register` post-install Job; the runtime catalogue is owned by Certify, not by this platform's DB.

The ID generator mints functional IDs against per-register pools. Pool configuration is in `idgenerator.idGenerator.appConfig.idTypes` (Helm values), not in the registry DB itself.

## Rationale

**Values-overlay, no forking.** The Helm chart is explicitly designed so that concrete registries (social, farmer, customer, etc.) install `openg2p-registry` and supply a small values overlay. They do not fork or wrap the chart. This means upgrades, security patches, and new features flow to all registry variants automatically without per-registry maintenance overhead. Everything variant-specific — extension images, hostnames, seed data, demo users — is a values concern.

**AWE is excluded from the chart.** The Approval Workflow Engine is intentionally installed once per environment by `commons-services` and shared across registries. Bundling it would mean running a separate AWE instance per registry, which creates operational cost and divergence risk.

**RPC-shaped staff API.** All staff portal endpoints are POST, none are GET. This reflects a server-action design: the API exposes domain operations (create, update, search) rather than resource state. This simplifies permission modelling — each named operation maps to exactly one `<resource>:<action>` IAM permission string.

**Dual authentication for VC issuance.** The agent authenticates via Keycloak (staff/agent IAM), while the beneficiary authenticates via eSignet. These are separate identity systems serving different populations. Separating them avoids conflating operational access control with beneficiary identity verification, which is critical for credential integrity.

**Polling for auth status.** The agent UI polls `get_authentication_status` rather than waiting for a webhook callback. This keeps the agent browser client simple (no callback endpoint, no long-polling connection) and is appropriate for a counter-service context where the agent is watching the interaction locally.

**Release name capped at 18 characters.** The `_validate.tpl` pre-install validation guards enforce this hard limit due to Kubernetes label value length constraints (63 chars). Release names appear twice in postgres-init Job names, and labels must stay within budget. The chart fails install immediately with a clear message rather than failing mid-install with a cryptic label error.

**Certify registration uses POST-then-PUT.** The `agent-vc-register` Job POSTs each credential config to Certify and falls back to PUT if Certify rejects it as a duplicate. Certify does not upsert, and failing to register a config leaves issuance broken at run time with no visible error. The Job now fails the hook (and thus the upgrade) if any config cannot be registered — previously all curl calls ended in `|| true`, silently losing failures.

## State and lifecycle

**VC issuance session (Agent Portal):**
```
IDLE
  → agent selects VC type (get_vc_types)
  → agent looks up beneficiary (lookup_beneficiary)
  → AUTHENTICATION_PENDING: agent initiates eSignet flow (start_authentication → returns QR / OTP)
  → beneficiary authenticates on their device (external to this system)
  → AUTHENTICATION_COMPLETE: agent polls status (get_authentication_status)
  → credential issued and returned to agent
  → ISSUED
  (or AUTHENTICATION_FAILED / TIMEOUT if polling exceeds session window)
```

**Change request lifecycle (Staff Portal, driven by AWE):**
```
PENDING (staff submits change via change-requests-core-data endpoints)
  → IN_REVIEW (AWE routes to approver)
  → APPROVED → record updated in register
  → REJECTED → no record change; staff notified
```
The pending count is exposed by `get_number_of_requests_pending`; the lifecycle transitions are driven by AWE.

**Credential configuration registration (deploy time):**
```
NOT_REGISTERED (new install)
  → post-install Job POSTs to Certify
  → REGISTERED (config_id known to Certify)
  (on upgrade: Job PUTs to update existing; idempotent)
```

## Dependencies

**Internal (other OpenG2P services):**
- AWE (Approval Workflow Engine) — shared from `commons-services`; drives change-request approval lifecycle
- Consent Manager — queried by Partner API before returning data to a partner; shared from `commons-services`
- Partner Management — holds partner keys for signature verification on Partner API calls
- Inji Certify — VC signing service; registry pushes credential configs to it at deploy time
- eSignet — beneficiary identity authentication during Agent Portal VC issuance
- ID Generator — mints functional IDs per register; bundled as a sub-chart (optional)
- Registry Connector — bundled sub-chart enabling cross-registry queries

**External infrastructure:**
- PostgreSQL — primary data store
- Redis — Celery task broker for async worker jobs
- Keycloak — IAM for staff and agents (separate realms); bootstrapped by `keycloak-init` sub-chart
- Garage / S3-compatible object storage — document and profile image storage

## Cross-layer flows

- Partner data ingestion via `POST /partner/ingest_data` — data model dispatch, ingestion pipeline, record creation — no flow page exists yet
- DCI synchronous search via `POST /dci/registry/sync/search` — DCI envelope unwrap, consent check, registry query, envelope response — no flow page exists yet
- Agent counter VC issuance — agent auth (Keycloak) + beneficiary auth (eSignet) → Certify sign → credential delivery — no flow page exists yet
- Staff change-request approval — staff submits edit → AWE routes to approver → approved change applied to register record — no flow page exists yet

## Deployment shape

The platform deploys up to 7 long-running components, all individually togglable:
- `staffApi` and `staffUi` — staff portal backend and frontend
- `partnerApi` — partner integration surface (DCI + data ingest)
- `beneApi` — beneficiary self-service (off by default)
- `agentPortalApi` — agent counter VC issuance
- `celeryBeat` — scheduled task producer
- `celeryWorker` — async task executor (activity sync, sample data load, etc.)

Plus post-install Kubernetes Jobs: `dbSeed` (seed registers/forms/approval-policies), `keycloak-init` bootstrap, `agent-vc-register` (push VC configs to Certify), and optionally `activity-samples` (load demo activity records).

The chart bundles sub-chart dependencies for PostgreSQL init, Redis, the ID Generator, Keycloak init, and Registry Connector — each individually conditioned. AWE is explicitly excluded and consumed from a shared cluster-level install. Helm release names must be 18 characters or fewer due to Kubernetes label length constraints.

Hostname convention: the staff portal sits at `<release>.<base-domain>`; derived API hostnames follow a `<release>-<api>-api.<base-domain>` pattern (e.g., staff API at `agents-staff-api.trial.openg2p.org` for release `agents`).

See [`helm/openg2p-registry/Chart.yaml`](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/Chart.yaml) and `questions.yaml` for the full component and configuration surface.

## Where to read deeper

- [`raw/repos/registry-platform/apis/docs/openapi/openapi-staff-portal.json`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/docs/openapi/openapi-staff-portal.json) — full staff portal endpoint catalogue (~50 RPC endpoints, 9 groups)
- [`raw/repos/registry-platform/apis/docs/openapi/openapi-partner.json`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/docs/openapi/openapi-partner.json) — DCI search envelope schema and partner ingest surface
- [`raw/repos/registry-platform/apis/docs/openapi/openapi-agent-portal.json`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/docs/openapi/openapi-agent-portal.json) — VC issuance polling flow and dual-auth pattern
- [`raw/repos/registry-platform/apis/docs/openapi/openapi-bene-portal.json`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/docs/openapi/openapi-bene-portal.json) — beneficiary self-service surface
- [`raw/repos/registry-platform/helm/openg2p-registry/Chart.yaml`](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/Chart.yaml) — sub-chart dependency versions and the values-overlay architecture rationale
- [`raw/repos/registry-platform/helm/openg2p-registry/questions.yaml`](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/questions.yaml) — full operator configuration surface (consent, signature validation, component toggles)
- [`raw/repos/registry-platform/helm/openg2p-registry/templates/_validate.tpl`](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/templates/_validate.tpl) — release name length guard and VC definition duplicate guard with rationale comments
- [`raw/repos/registry-platform/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml`](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml) — Certify registration Job with POST-then-PUT logic and issuer DID stamping
- [`raw/repos/registry-platform/helm/openg2p-registry/files/iam-registration/agent-payload.json`](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/files/iam-registration/agent-payload.json) — agent realm permission model (`register:issue_credential`, `register:verify_credential`)
