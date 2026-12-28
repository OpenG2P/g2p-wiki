---
title: OpenAgriStack — Agri Stack Composite
type: entity
slug: entity-open-agri-stack
commit_sha: 6a091916bfe779acf6869a86e91f706c16a3e4df
sources:
  - raw/repos/open-agri-stack/README.md
  - raw/repos/open-agri-stack/composite/docs/openapi/openapi-composite.json
  - >-
    raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/admin_controller.py
  - >-
    raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/api_docs.py
  - >-
    raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/consent_template_controller.py
  - >-
    raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/jwks_controller.py
  - >-
    raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/use_case_controller.py
related: []
tags:
  - agri
  - dpi
  - composite
  - dci
  - registries
  - consent
  - partner-api
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/open-agri-stack/blob/6a091916bfe779acf6869a86e91f706c16a3e4df/README.md
  - >-
    https://github.com/OpenG2P/open-agri-stack/blob/6a091916bfe779acf6869a86e91f706c16a3e4df/composite/docs/openapi/openapi-composite.json
  - >-
    https://github.com/OpenG2P/open-agri-stack/blob/6a091916bfe779acf6869a86e91f706c16a3e4df/composite/backend/src/openg2p_agri_composite/controllers/admin_controller.py
  - >-
    https://github.com/OpenG2P/open-agri-stack/blob/6a091916bfe779acf6869a86e91f706c16a3e4df/composite/backend/src/openg2p_agri_composite/controllers/api_docs.py
  - >-
    https://github.com/OpenG2P/open-agri-stack/blob/6a091916bfe779acf6869a86e91f706c16a3e4df/composite/backend/src/openg2p_agri_composite/controllers/consent_template_controller.py
  - >-
    https://github.com/OpenG2P/open-agri-stack/blob/6a091916bfe779acf6869a86e91f706c16a3e4df/composite/backend/src/openg2p_agri_composite/controllers/jwks_controller.py
  - >-
    https://github.com/OpenG2P/open-agri-stack/blob/6a091916bfe779acf6869a86e91f706c16a3e4df/composite/backend/src/openg2p_agri_composite/controllers/use_case_controller.py
input_hash: ffb33a8d95bef93a282d46aeaef8e3c5395f4ab5fa248d1133bead49494a6eba
---
## Purpose

OpenAgriStack is a Digital Public Infrastructure bundle for agriculture. Its core artefact is the **Composite service**: a configuration-driven query orchestrator that serves approved use cases by querying multiple agricultural registries (farmer registry, crop-sown registry, land registry, etc.) under the subject's consent and returning a single signed response. The Composite holds no beneficiary data of its own — it is a privacy-preserving relay that resolves subject identities, fans out DCI-protocol queries to source registries, assembles the results, and signs the envelope before returning it to the requesting partner (e.g., a bank assessing a farmer's loan eligibility). New use cases are added as YAML configuration files, not code.

The repository also contains a staff console UI, a Helm chart for deployment, test scripts, and an uninstall script.

## Public surface

12 operations across 4 groups (GET 11, POST 1):

- **Use cases (3)** — public, unauthenticated read surface: list all published use cases, describe one by `name@major`, and POST a signed query. The describe endpoints return configuration only and need no signature. The query endpoint is the only POST; it accepts and returns a detached-JWS-signed envelope (`{signature, header, message}`).
- **Keys (1)** — `GET /.well-known/jwks.json`: the Composite's own public signing key(s), consumed by Partner Management to verify Composite-signed responses.
- **Console / staff (7)** — read-only introspection endpoints under `/composite/v1/admin`, gated by `composite:view` via `iam_core` permission decorator (IAM session cookie or Bearer token). Covers: system overview, use-case listing with PM grant status, per-use-case detail, registry list, registry data-scope catalogue, partner listing with keys, and paginated call log.
- **Ping (1)** — standard health probe.

**Auth model split**: the partner API authenticates via signed JWS envelopes verified against the partner's keys in Partner Management — there is no Keycloak token involved. The staff console uses the standard IAM session. An internal endpoint (`/composite/v1/internal/consent-templates`) is kept entirely off the public host by Istio VirtualService; requests that arrive via the public gateway are rejected with 404 at the application level.

Full operation list: [`composite/docs/openapi/openapi-composite.json`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/docs/openapi/openapi-composite.json).

## Data model

The Composite itself owns very little durable state — most of its "data" is loaded from YAML files at startup and queried from external registries at runtime.

- **Published use cases** — compiled in-memory from YAML files in the Helm chart / config volume (`CompiledUseCase`). Each is versioned as `name@major.minor.patch` and referenced externally as `name@major`. Carries: input spec (accepted subject ID types, parameters, batch limits), source list (which registries, mandatory/optional, required data scopes, dependency order), consent requirements, output field set, rate limits per partner. No database table.
- **Call log (activity)** — optional, stored in database when console is enabled. Records use case reference, partner ID, HTTP status, outcome code, failure reason, per-source statuses, and timing. **Explicitly stores no request or response payload** — privacy by design. Capped display at 10,000 rows; `total_capped` flag signals overflow.
- **Registry data-scope catalogue** — fetched from each registry's catalogue URL at startup and on demand (`refresh=true`). Cached in memory. Maps data scope identifiers to field lists and current versions.
- **Partner policies** — not owned here; read from Partner Management on demand. Used to validate that a requesting partner has an active policy for the queried use case, and to populate the console's partner and grant views.

Point at [`composite/docs/openapi/openapi-composite.json`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/docs/openapi/openapi-composite.json) (schema section) and the `api_docs.py` controller file for the envelope and use-case description shapes.

## Rationale

**Configuration-driven use cases over code**: New agricultural lending or insurance products require different registry combinations and consent scopes. By encoding use cases as YAML (what registries, what scopes, what consent purpose, mandatory vs optional sources), the Composite can serve new use cases without a code deployment — only a config update and restart. This also allows versioned rollout of breaking use-case changes via `name@major` routing.

**Signed envelope protocol instead of token-based auth for partners**: Agricultural data consumers (banks, insurers, MFIs) are institutional partners operating at the API level, not end users with sessions. Using a detached JWS over the full `{header, message}` payload guarantees non-repudiation of the partner's query and means keys can be rotated in Partner Management without touching the partner's integration contract.

**No beneficiary data persistence**: The Composite is a relay, not a registry. Storing query results would create a secondary copy of sensitive agricultural records, multiplying privacy exposure. The call log records only outcomes and timings — enough to audit and debug, not enough to reconstruct the beneficiary's data.

**Mandatory vs optional sources**: Agricultural queries often span registries with uneven availability (a land registry may be offline; the farmer registry is core). The mandatory/optional distinction at the use-case level lets partners receive partial answers when non-critical sources fail, rather than surfacing a hard error.

**Internal consent template endpoint off public host**: The Exchange Consent Manager's Partner Consent Portal needs to know what consent scopes each use case requires for each partner, without exposing that catalogue publicly. Routing `composite/v1/internal` only within the cluster (Istio VirtualService + application-level `x-forwarded-host` check) achieves this without a separate internal service.

## State and lifecycle

**Use case publication lifecycle** (config-time, not runtime):
`draft` YAML file → loaded at startup → `published` (in-memory registry) | `failed-to-load` (logged, excluded from registry)

Versioning: a use case at `name@major` is served; calling `name` without a major resolves to the highest published major. Breaking changes bump the major; patches and minors do not change the external reference.

**Per-source status in a query** (runtime, per-request):
`ok` | `no_record` | `denied` | `unavailable` | `error`

A mandatory source in any non-`ok` state terminates the request with a corresponding top-level error code (`source_denied`, `source_unavailable`, `source_error`). An optional source in a non-`ok` state leaves its output fields `null`; the response is still HTTP 200.

**Response envelope status**:
`succ` (success) | `rjct` (rejection) — carried in `header.status` of the signed response envelope. Even error responses are signed envelopes; the error body is in `message.error.{code, message}`.

## Dependencies

**Internal OpenG2P**:
- Partner Management service — key lookup for signature verification, use-case policy checks per partner, rate limit metadata
- Exchange Consent Manager (optional, exchange consent mode) — consent lookup by `consent_id`, or auto-lookup by partner + subject + purpose when neither `consent_id` nor `consent_jws` is provided
- Agricultural source registries (farmer registry, crop-sown registry, land registry, etc.) — queried via DCI-protocol search endpoints

**Framework**:
- `openg2p_fastapi_common` — `BaseController`, `ErrorListResponse`
- `iam_core` — `require_permissions` decorator for console endpoints

**Infrastructure**:
- PostgreSQL (optional) — for console activity log and use-case call history; the service runs stateless without it
- Istio (expected) — VirtualService controls public vs in-cluster routing for the internal consent-template endpoint

## Cross-layer flows

- Agri Composite use-case query flow (partner signs request → Composite verifies against Partner Management → Consent Manager checks/resolves consent → Composite fans out to registries via DCI → assembles and signs response) — no flow page exists yet
- Consent template provisioning flow (Exchange Consent Manager reads `/composite/v1/internal/consent-templates` per partner to populate Partner Consent Portal) — no flow page exists yet

## Deployment shape

Single Python service (`openg2p-agri-composite`) built on FastAPI via `openg2p_fastapi_common`. Four active controllers mount under a single router. The console and activity log are conditionally enabled — the service runs without a database when the console is off. Configuration (use-case YAML files, registry endpoints, Partner Management URL, signing key, consent mode) is injected via Helm values.

Helm chart and UI for the staff console are co-located under `composite/`. Test and setup scripts are under `scripts/`.

## Where to read deeper

- [`raw/repos/open-agri-stack/composite/docs/openapi/openapi-composite.json`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/docs/openapi/openapi-composite.json) — full OpenAPI spec: all operation shapes, envelope schemas, error codes
- [`raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/api_docs.py`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/backend/src/openg2p_agri_composite/controllers/api_docs.py) — Pydantic models for the signed envelope, use-case description, and query request/response; the canonical definition of the wire format
- [`raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/use_case_controller.py`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/backend/src/openg2p_agri_composite/controllers/use_case_controller.py) — partner API handler, showing how the signed body is passed raw to the engine for signing of error responses
- [`raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/consent_template_controller.py`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/backend/src/openg2p_agri_composite/controllers/consent_template_controller.py) — in-cluster consent template logic and the `x-forwarded-host` guard pattern
- [`raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/admin_controller.py`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/backend/src/openg2p_agri_composite/controllers/admin_controller.py) — console read path; shows how Partner Management grants are resolved per use case
