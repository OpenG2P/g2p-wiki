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
  - raw/repos/registry-platform/helm/openg2p-registry/templates/_helpers.tpl
  - raw/repos/registry-platform/helm/openg2p-registry/templates/_validate.tpl
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/templates/activity-samples/job.yaml
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/files/iam-registration/agent-payload.json
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/files/iam-registration/payload.json
related: []
tags:
  - registry
  - platform
  - api
  - helm
  - verifiable-credentials
  - dci
  - celery
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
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
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/templates/_helpers.tpl
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/templates/activity-samples/job.yaml
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/files/iam-registration/agent-payload.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/561566608cbbbc4845d7e51330b3df05c1809821/helm/openg2p-registry/files/iam-registration/payload.json
input_hash: 250d3bd680f67335f0d37ccf19da2f3e8c54a5b632b22849426ae69e43bd9431
---
## Purpose

The registry-platform is the Gen2 OpenG2P core that every registry deployment — social, farmer, customer, or domain-specific — is built from. It ships the core libraries, four independently deployable API services, background processing workers, and the single canonical Helm chart that any registry installs and customises through a values overlay. The platform does not contain programme logic or domain-specific rules; those live in extension packages. Its job is to provide the structural backbone: data model, four distinct portal surfaces (staff, partner, beneficiary, agent), async task processing, identity-gated VC issuance, DCI-compliant search, and consent-enforced data sharing.

## Public surface

Four separate FastAPI services, each with its own OpenAPI spec:

**Staff Portal API** (~174 operations, 22 controller groups) — the primary staff-facing management surface. Almost entirely POST-shaped (173 POST, 1 GET health ping); the API is RPC-oriented, not REST. Groups span registry configuration, theme, language, register metadata/tabs/sections, register-data (record CRUD), change requests, ingestion config and data, outgestion config, documents, templates, attributes, verifications, intake forms, completion score, and VC config. All operations are gated by IAM permission decorators using `<resource>:<action>` mnemonics. Full path list in `openapi-staff-portal.json`.

**Partner API** (3 operations) — a deliberately small surface serving two distinct concerns:
- `POST /partner/ingest_data` — data ingestion from certified partners; dispatches to the correct processing pipeline via the `?data_model=` query parameter. Partner signature is validated against keys in Partner Management before any data is accepted.
- `POST /dci/registry/sync/search` — registry search following the DCI sync-search envelope protocol (`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`), not a typical CRUD query. Subject to consent enforcement before data is returned.

**Beneficiary Portal API** (4 operations) — self-service surface for enrolled beneficiaries. Three authenticated operations: get a named register's data for the caller, list all accessible registers, and retrieve a register's section structure. Lightweight; the beneficiary authenticates once and reads their own record.

**Agent Portal API** (8 operations) — issues and verifies verifiable credentials at an agent counter. Agents authenticate against Keycloak's dedicated `agent` realm (separate from staff). Beneficiaries must separately authenticate in-the-moment through eSignet before anything is issued. The issuance flow is a multi-step state machine (see State and lifecycle). Full specs in `openapi-agent-portal.json`.

## Data model

No migration files were present in the provided structural sources; the domain areas below are inferred from the Staff Portal API's controller groups and should be treated as characterisation, not authoritative schema.

The platform owns a single PostgreSQL database shared across all services for a given deployment. Domain areas:

- **Registry and register metadata** — multi-level hierarchy: one registry configuration → many registers → tabs → sections → fields (attributes). Registry theme and language are separately configurable. The `completion-score` area tracks field-population completeness per record.
- **Register data** — the actual beneficiary/entity records stored per register. Supports intake-form ingestion paths alongside direct data writes.
- **Change requests** — a durable audit trail for record mutations routed through approval workflows. The `change-requests-core-data` group handles the base fields; `change-requests` handles the full workflow surface. Records enter a pending state and are approved or rejected by staff or the approval workflow engine.
- **Ingestion** — ingestion-config defines how data is mapped and classified; ingestion-data tracks individual inbound records as they are processed. Separate outgestion-config area manages how data is exported to partners.
- **Documents and templates** — attachments and document-generation templates associated with records.
- **VC config** — per-register credential configuration referencing Certify's credential_configuration_ids. Distinct from the deployment-time `agentPortalApi.vcDefinitions` values, which push configs into Certify at install.
- **Verifications** — records of identity or eligibility verification events against beneficiary records.

## Rationale

**Single chart, values overlay** — the central architectural decision is that concrete registries do not fork or wrap the Helm chart. They install `openg2p-registry` unmodified and supply a small values overlay specifying their extension images, `registryVariant`, hostname, and seed image. Everything variant-specific is values; templates are generic. This ensures platform improvements (security patches, new features) propagate to all deployments without per-fork merge effort.

**Four separate API services** — the services are separated by audience and trust model, not by domain. Staff have full CRUD access; partners have only consent-scoped read and consent-scoped ingest; beneficiaries can only read their own records; agents operate in a distinct Keycloak realm and issue credentials with a mandatory second-party eSignet authentication. Separating the services lets each be scaled, secured, and exposed independently — the partner API can be internet-facing while the staff API stays internal.

**RPC-shaped staff API** — the 173-POST staff surface reflects a data-model-driven code-generation pattern rather than hand-authored REST. The API surface is derived from the data model's structure, so operations are `create_X`, `get_X`, `update_X`, `delete_X` on each domain entity rather than REST verbs on resource paths. This is a known trade-off: exhaustive coverage at the cost of REST conventions.

**AWE is a shared environment dependency, not a bundled subchart** — the Approval Workflow Engine was previously bundled. It was deliberately moved to `commons-services` and installed once per environment, with all registries in that environment consuming it. The comment in `Chart.yaml` explicitly captures this: "AWE is no longer bundled here — it is installed once per environment by commons-services." This avoids multiple AWE instances per environment and centralises approval policy management.

**Release name hard cap at 18 characters** — a non-obvious Kubernetes constraint. The chart's postgres-init Job names embed the release name twice (prefix + suffix), and the auto-injected `batch.kubernetes.io/job-name` Pod label has a 63-character limit. The `_validate.tpl` guard fails the install with a clear error rather than letting it succeed and produce a broken Job label mid-upgrade.

**Credential config registration as a post-install hook** — Certify is a generic signing service that only issues credential types it already knows about. The Agent Portal API pushes `credential_configuration_id` claims, so the Helm chart includes a post-install/post-upgrade Job that registers `agentPortalApi.vcDefinitions` with Certify. The Job uses POST-then-PUT (not upsert) because Certify rejects duplicate POSTs; the pattern makes it safe to re-run on every upgrade.

## State and lifecycle

**VC issuance (Agent Portal)** — a multi-step flow with explicit polling:
1. `get_vc_types` — agent selects credential type for this counter
2. `lookup_beneficiary` — locate the beneficiary record
3. `start_authentication` — initiate eSignet authentication for the beneficiary; returns a session/transaction reference
4. `get_authentication_status` — polled by the agent portal UI until the beneficiary completes eSignet authentication
5. `issue_vc` (inferred from spec structure) — credential is issued once authentication is confirmed
6. `get_issuance_status` (inferred) — polled until Certify completes signing

**Change request lifecycle** — change requests against register data move through: `PENDING` → (staff or AWE action) → `APPROVED` or `REJECTED`. The `change-requests-core-data` group handles atomic mutations; the full `change-requests` group adds the workflow surface (listing, approving, rejecting, counting pending). The `/registry-config/get_number_of_requests_pending` endpoint on the staff surface feeds dashboard widgets.

**Ingestion pipeline** — an inbound data record flows: ingest-config defines the mapping → `POST /partner/ingest_data` accepts the payload → record is queued → Celery worker processes against the named data model → record appears in register-data. Sample data loading and activity loading follow the same Celery/beat path and are seeded by post-install Jobs with idempotency advisory locks.

**Certify credential config** — `UNREGISTERED` → `POST /credential-configurations` → `REGISTERED` (or `PUT` on upgrade to update). The Job fails the release rather than leaving a type unregistered, since unregistered types fail silently at issuance time in the field.

## Dependencies

**Internal (other OpenG2P entities)**
- OpenG2P ID Generator — mints functional IDs per register; bundled as a subchart, one pool per register, configured via `idgenerator.idTypes`
- Partner Management — holds partner keys used to validate `partnerSignatureValidationEnabled` checks in the Partner API
- Consent Manager (`commons-services-cm-partner-api`) — queried by the Partner API before returning any data when `consentEnforcementEnabled` is true
- Inji Certify — VC signing service; registry pushes `credential_configuration_ids` to it at install; Agent Portal API sends signing requests at issuance time
- eSignet — beneficiary authentication before VC issuance; external to this chart
- AWE (Approval Workflow Engine) — shared environment-level service (`commons-services`), not a subchart

**Infrastructure**
- PostgreSQL — primary data store; host defaults to `commons-postgresql`
- Redis — Celery broker for beat/worker async task processing
- Keycloak — two realms: `staff` realm for portal users, `agent` realm for field agents (separate IAM registration payloads for each)
- Garage / MinIO (S3-compatible) — object storage for documents and sample profile images; defaults to in-cluster `commons-garage:3900`

## Cross-layer flows

- Agent-counter VC issuance (agent authenticates via Keycloak agent realm, beneficiary via eSignet, credential signed by Certify) — no flow page exists yet
- Partner data ingest (signed POST, signature validation, data model dispatch, Celery processing) — no flow page exists yet
- DCI sync search (Partner API DCI envelope, consent check, registry query, response envelope) — no flow page exists yet
- Change request approval (staff creates change request, AWE routes for approval, record updated on approval) — no flow page exists yet
- Beneficiary self-service record read (Beneficiary Portal API, single-auth, own-record scope) — no flow page exists yet

## Deployment shape

Runs as up to 8 Kubernetes workloads per registry installation:
- `staffApi` — Staff Portal API service
- `staffUi` — Staff Portal UI (front-end container)
- `partnerApi` — Partner API service
- `beneApi` — Beneficiary Portal API (optional, off by default)
- `agentPortalApi` — Agent Portal API (optional)
- `celeryBeat` — Celery beat producer (scheduled task dispatcher)
- `celeryWorker` — Celery worker (async task executor)
- `dbSeed` — post-install/post-upgrade Job that loads registry configuration and optionally sample data

Post-install Helm hooks: `dbSeed` (weight 10), `keycloak-init` bootstrapping (weight 15), Certify credential config registration (weight 16), activity samples loading (weight 20).

Config surface is large: `questions.yaml` exposes ~50 Rancher UI variables across General, Infrastructure, Components, Partner API, Consent, Images, DB Seed, and VC Issuance groups. The most consequential toggles are `partnerSignatureValidationEnabled`, `consentEnforcementEnabled`, and the per-component `enabled` flags.

Helm release name must be **18 characters or fewer** — enforced at install time by `_validate.tpl` to prevent Kubernetes label value overflow in postgres-init Job names.

## Where to read deeper

- [`raw/repos/registry-platform/apis/docs/openapi/openapi-staff-portal.json`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/docs/openapi/openapi-staff-portal.json) — full 174-operation staff surface; authoritative for path names, request/response schemas
- [`raw/repos/registry-platform/apis/docs/openapi/openapi-partner.json`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/docs/openapi/openapi-partner.json) — DCI envelope schema (`DciSearchRequestEnvelope`) and ingest request shape
- [`raw/repos/registry-platform/apis/docs/openapi/openapi-agent-portal.json`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/docs/openapi/openapi-agent-portal.json) — VC issuance step sequence and authentication status polling contracts
- [`raw/repos/registry-platform/apis/docs/openapi/openapi-bene-portal.json`](https://github.com/OpenG2P/registry-platform/blob/develop/apis/docs/openapi/openapi-bene-portal.json) — beneficiary portal request/response shapes
- [`raw/repos/registry-platform/helm/openg2p-registry/Chart.yaml`](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/Chart.yaml) — subchart dependency versions and the AWE-removal rationale note
- [`raw/repos/registry-platform/helm/openg2p-registry/questions.yaml`](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/questions.yaml) — full Rancher UI config surface with field descriptions and conditional visibility rules
- [`raw/repos/registry-platform/helm/openg2p-registry/templates/_validate.tpl`](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/templates/_validate.tpl) — release-name length guard with arithmetic explanation; duplicate VC config_id guard
- [`raw/repos/registry-platform/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml`](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml) — Certify registration Job logic, POST-then-PUT upsert pattern, issuer DID stamping
