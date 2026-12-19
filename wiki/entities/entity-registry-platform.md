---
title: Registry Platform
type: entity
slug: entity-registry-platform
commit_sha: 144a0e725535d3f69ca51536f7ce42037c60bbf1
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
    raw/repos/registry-platform/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/templates/activity-samples/job.yaml
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/files/iam-registration/agent-payload.json
  - >-
    raw/repos/registry-platform/helm/openg2p-registry/files/iam-registration/payload.json
related: []
tags:
  - registry
  - platform
  - gen2
  - vc-issuance
  - dci
  - helm
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/apis/docs/openapi/openapi-agent-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/apis/docs/openapi/openapi-bene-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/apis/docs/openapi/openapi-partner.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/apis/docs/openapi/openapi-staff-portal.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/helm/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/helm/openg2p-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/helm/openg2p-registry/templates/_helpers.tpl
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/helm/openg2p-registry/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/helm/openg2p-registry/templates/activity-samples/job.yaml
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/helm/openg2p-registry/files/iam-registration/agent-payload.json
  - >-
    https://github.com/OpenG2P/registry-platform/blob/144a0e725535d3f69ca51536f7ce42037c60bbf1/helm/openg2p-registry/files/iam-registration/payload.json
input_hash: 335c81bcbe83a95a7c879586e5bb94a3ffb0d6420acf2074e1dfb44b60a8a7d6
---
## Purpose

The registry platform is the second-generation (Gen2) foundation for all OpenG2P registries — social, farmer, national, or any domain-specific variant. It provides the shared core: a configurable data model, four distinct API surfaces (staff, partner, beneficiary, agent), async background processing, and a single Helm chart that any concrete registry installs with a values overlay. The platform itself carries no domain-specific data; all variant concerns (register definitions, intake forms, approval policies, seed data) are supplied at deploy time. It is the layer between the OpenG2P infrastructure commons (Keycloak, Postgres, Redis, AWE, Consent Manager) and the concrete registry implementations that sit above it.

## Public surface

Four independent FastAPI services, each with its own OpenAPI spec and authentication realm:

**Staff Portal API** (~50 POST endpoints, 9 controller groups) — the internal back-office surface for registry administrators. Groups cover registry-config, data-model, ingestion-config, ingestion-data, documents, change-requests-core-data, completion-score, attributes, and intake-form-data. All endpoints are POST, RPC-shaped rather than REST. Auth is via the standard `iam_core` permission decorator pattern using `<resource>:<action>` strings. Full path list in `openapi-staff-portal.json`.

**Partner API** (2 substantive endpoints) — the external surface for data-sharing partners:
- `POST /partner/ingest_data` — receives bulk data from a partner, dispatches on the `?data_model=` query param to select the ingestion pipeline. Entry point for partner-driven data flows.
- `POST /dci/registry/sync/search` — DCI envelope search; not a CRUD endpoint, follows the DCI sync-search protocol with a typed `DciSearchRequestEnvelope`/`DciSearchResponseEnvelope`. Enables interoperability with other DCI-compliant registries.

Both partner endpoints require partner signature validation (on by default; toggleable via `global.partnerSignatureValidationEnabled`). Data returned is filtered by consent before leaving the service (`global.consentEnforcementEnabled`, on by default).

**Beneficiary Portal API** (~3 endpoints) — self-service read surface for registered individuals. Endpoints cover fetching a specific register's data, listing all registers a beneficiary appears in, and retrieving a register's section structure. Authenticated by the beneficiary's own identity (eSignet). Full path list in `openapi-bene-portal.json`.

**Agent Portal API** (4 endpoints, VC-issuance group) — drives the counter-based verifiable credential issuance workflow:
1. `POST /vc-issuance/get_vc_types` — returns what credential types this deployment can issue; drives the agent's type selector.
2. `POST /vc-issuance/lookup_beneficiary` — locates the registrant by identifier before authentication begins.
3. `POST /vc-issuance/start_authentication` — initiates the beneficiary's eSignet auth session.
4. `POST /vc-issuance/get_authentication_status` — polled by the agent UI until the beneficiary completes eSignet; triggers credential issuance on success.

The agent authenticates against a **separate Keycloak `agent` realm** (not the staff realm) with two distinct permissions: `register:issue_credential` and `register:verify_credential`. This realm separation is registered via a dedicated IAM payload at install time (`files/iam-registration/agent-payload.json`), distinct from the staff portal's IAM registration.

## Data model

No migration files are present in the structural inputs; the data model must be inferred from the API surface. Key owned entities visible from the APIs:

- **Registry configuration** — defines which registers exist, their data models, intake forms, ingestion configs, and approval policies. Created and managed by staff; seeded at install.
- **Registrant records** — the population of individuals or entities tracked by this registry. Carry completion scores (a measure of data quality) and are addressable by the beneficiary portal and partner search.
- **Ingestion data / documents** — raw data submitted via staff or partner channels, before transformation to canonical records.
- **Change requests** — proposed mutations to registrant records, subject to an approval workflow. The staff portal has a dedicated `change-requests-core-data` controller group.
- **Activities** — operational events recorded against registrant records; sample data loaded via a dedicated Celery job at install.
- **VC definitions** — credential configuration objects (`agentPortalApi.vcDefinitions`) pushed to Inji Certify at install. Each definition has a `config_id` that must be unique; duplicates silently corrupt credential issuance.

The data-model and intake-form configuration is a first-class runtime artefact (not baked into code), allowing the same platform binary to serve registries with entirely different field sets.

## Rationale

**Values-overlay over chart-forking** — the Helm chart's design philosophy (stated explicitly in `Chart.yaml`) is that concrete registries do not fork or wrap the chart; they install it with a small overlay. This keeps platform fixes and new features available to all registries without merge gymnastics, and enforces a clean boundary between platform code and instance configuration.

**AWE unbundled from the registry chart** — a comment in `Chart.yaml` notes that AWE (approval workflow engine) was formerly bundled per registry and is now installed once by commons-services and shared across registries in the same environment. This reduces resource duplication and ensures approval workflow state is centrally visible.

**Separate `agent` Keycloak realm** — field agents operate at a counter issuing credentials to walk-in beneficiaries; they neither need nor should have access to staff registry management functions. A separate realm with minimal permissions (`issue_credential`, `verify_credential`) limits blast radius if an agent credential is compromised.

**Consent enforcement as a feature flag** — `global.consentEnforcementEnabled` defaults on but can be disabled for testing or staged rollout before the Consent Manager is deployed. Explicitly named in the Rancher questions UI, making the security posture visible to operators who may otherwise not notice that consent is bypassed.

**Release name ≤ 18 characters** — a hard validation guard in `_validate.tpl`, explained in detail: the id-generator's postgres-init Job embeds the release name twice in its resource name, and Kubernetes enforces a 63-character limit on the auto-injected `batch.kubernetes.io/job-name` Pod label. At 18 chars, the formula `2 × len(release) + 27 ≤ 63` holds. The guard fails `helm install` with an actionable message rather than a mid-install cryptic API error.

**VC config registered at install, not at first issuance** — the Certify credential-config registration Job runs as a Helm hook weighted after db-seed. The rationale (from the template comment) is that credential types must be pre-registered or the first issuance attempt fails at runtime with nothing to point at. The Job uses POST-then-PUT to be idempotent across upgrades. A missing issuer DID fails the install rather than producing unverifiable credentials in the field.

## State and lifecycle

**VC issuance (agent portal):**
`LOOKUP_PENDING → BENEFICIARY_FOUND → AUTHENTICATION_STARTED → AUTHENTICATION_COMPLETE → VC_ISSUED`

The agent portal API encodes this as a 4-step polling flow. The beneficiary must complete eSignet before the credential is issued; if authentication times out or the status endpoint is never polled to completion, the session is abandoned with no credential issued.

**Change request lifecycle (staff portal):**
Implied by the `change-requests-core-data` controller group and integration with AWE. The exact states are not visible from the structural files alone — read the staff portal OpenAPI spec and the AWE integration for the full state machine.

## Dependencies

**Internal (other OpenG2P entities):**
- **ID Generator** — mints functional IDs for registrant records; one pool per register, configured via `idgenerator.idGenerator.appConfig.idTypes`.
- **Keycloak Init** — provisions realms, clients and initial users at install.
- **Registry Connector** — a Helm subchart that wires the registry's hostname and partner API service into the shared network fabric.
- **Consent Manager** — called by the Partner API before returning data; URL configurable, defaults to the commons-services instance. The registry is a *consumer* of Consent Manager, not its owner.
- **Partner Management** — holds partner keys and policies; the Partner API validates inbound signatures against it.
- **AWE (Approval Workflow Engine)** — drives the change-request approval process; consumed from commons-services, not installed per-registry.
- **Inji Certify** — VC signing service; receives credential_config registrations at install and signs credentials at issuance time.

**External infrastructure:**
- PostgreSQL — primary data store; the commons postgresql by default, overridable.
- Redis — Celery broker for background task queue.
- Keycloak — IdP for staff auth (standard realm) and agent auth (separate `agent` realm).
- eSignet — beneficiary authentication before VC issuance and self-service portal access.
- Object storage (Garage / S3-compatible) — profile images and documents; configured via `global.minioHost`.

## Cross-layer flows

- Partner data ingest via `POST /partner/ingest_data` dispatching on `?data_model=` — no flow page exists yet.
- DCI sync-search via `POST /dci/registry/sync/search` — no flow page exists yet.
- Agent Portal VC issuance (lookup → eSignet auth → Certify sign → credential returned) — no flow page exists yet.
- Beneficiary self-service registry read via Beneficiary Portal API — no flow page exists yet.

## Deployment shape

The `openg2p-registry` Helm chart deploys up to 7 services from a single install:

| Component | Role |
|---|---|
| `staffApi` | Staff Portal API (FastAPI) |
| `staffUi` | Staff Portal UI (static) |
| `partnerApi` | Partner API (FastAPI; DCI + data ingest) |
| `beneApi` | Beneficiary Portal API (FastAPI; off by default) |
| `agentPortalApi` | Agent Portal API (FastAPI; VC issuance) |
| `celeryBeat` | Scheduled task producer |
| `celeryWorker` | Async task executor (background processing, activity loading) |

All API services share the same environment variable surface (a merged `envVars` / `envVarsFrom` map rendered via per-service helpers). The chart validates release-name length at `helm install` time and fails fast rather than producing partial installations.

Data stores: one PostgreSQL database (seeded at install via `dbSeed` Job), one Redis instance for Celery.

Chart versioning follows a CI-driven convention: `0.0.0-develop.N` on the develop branch, `N.N.0-rc.N` on release lines, and `N.N.N` for frozen release tags. The `version:` field in `Chart.yaml` is a static placeholder; CI overrides it.

Point at `helm/openg2p-registry/questions.yaml` for the full operator-facing configuration surface (Rancher UI questions), which covers about 50 configurable values across General, Infrastructure, Components, Partner API, Consent, Images, DB Seed, Keycloak, ID Generator, and Agent Portal groups.

## Where to read deeper

- `raw/repos/registry-platform/apis/docs/openapi/openapi-staff-portal.json` — full ~50-endpoint staff portal surface with request/response schemas.
- `raw/repos/registry-platform/apis/docs/openapi/openapi-partner.json` — DCI envelope schema (`DciSearchRequestEnvelope`, `DciConsent`, `DciAuthorize`) and ingest endpoint.
- `raw/repos/registry-platform/apis/docs/openapi/openapi-agent-portal.json` — VC issuance 4-step flow with full request/response schemas.
- `raw/repos/registry-platform/apis/docs/openapi/openapi-bene-portal.json` — beneficiary self-service surface.
- `raw/repos/registry-platform/helm/openg2p-registry/Chart.yaml` — dependency versions, design rationale comments, versioning convention.
- `raw/repos/registry-platform/helm/openg2p-registry/questions.yaml` — operator-facing configuration surface with descriptions.
- `raw/repos/registry-platform/helm/openg2p-registry/templates/_validate.tpl` — release-name and VC-definition uniqueness guards with rationale.
- `raw/repos/registry-platform/helm/openg2p-registry/templates/agent-portal-api/credential-config-register.yaml` — Certify credential-config registration hook with idempotency and error-handling logic.
- `raw/repos/registry-platform/helm/openg2p-registry/files/iam-registration/agent-payload.json` — agent realm permission definitions.
