---
title: OpenAgriStack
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
  - agriculture
  - dpi
  - composite-service
  - dci
  - consent
  - registries
  - signed-envelope
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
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
input_hash: 93223d832b29d80d83297639cb2433d204803ea175ba58f1060c0427c01ffaaa
---
## Purpose

OpenAgriStack is a Digital Public Infrastructure bundle for agriculture. Its principal component is the **Composite service** — a consent-aware query broker that serves pre-declared *use cases* (e.g., `loan-profile`) by fanning out to multiple agricultural registries over DCI, checking the subject's consent, and returning a single signed response envelope. The service itself stores no subject data; it is a pure pass-through that aggregates registry answers under cryptographic accountability. Alongside the backend, the repository ships a staff console UI and a Helm chart (`composite/`), plus partner-test and one-time-exchange-setup scripts (`scripts/`).

## Public surface

Three distinct trust surfaces, each with a different authentication model:

**Partner API** (signed envelopes, no Keycloak): Five endpoints grouped under `/composite/v1/use-cases`. The two `GET` describe endpoints need no signature and return use-case configuration only. The `POST /…/query` endpoint requires a detached JWS envelope: the partner signs `{header, message}` with a key registered in Partner Management, and the Composite signs every response — including error responses — with its own key. Trust is rooted in Partner Management, not in a session token. Full spec in [`raw/repos/open-agri-stack/composite/docs/openapi/openapi-composite.json`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/docs/openapi/openapi-composite.json).

**Console API** (IAM session, `composite:view`): Seven read-only `GET` routes under `/composite/v1/admin/` (overview, use-cases listing with PM grants, registries and their data-scope catalogues, partners, call activity log). Gated by an IAM session cookie or `Authorization: Bearer` with the `composite:view` permission. Only present when the console is enabled and a database is configured.

**Internal endpoint** (in-cluster only, no auth): `GET /composite/v1/internal/consent-templates` and `…/{code}`, not included in the public OpenAPI schema. Serves use-case consent templates to the Exchange Consent Manager's Partner Consent Portal. The Helm chart's VirtualService blocks `/composite/v1/internal` on the public host; the controller also checks for the `x-forwarded-host` header and returns 404 if the request arrived through the public gateway — a defence-in-depth layer against misconfigured routing.

**JWKS endpoint**: `GET /.well-known/jwks.json` — the Composite's public signing key(s), read by Partner Management during onboarding. Rotating the signing key requires no re-entry anywhere; Partner Management re-reads from this URL.

## Data model

The Composite owns no subject data at rest — a deliberate privacy-by-design choice. What it does persist:

- **Use-case definitions**: YAML files loaded at startup into an in-memory registry. Each specifies the use case name and major version (`name@major`), required subject ID types, parameters, source registries with mandatory/optional distinction and their data scopes, consent requirements, response field mapping, and optional rate limit per partner. These are configuration files, not database rows.
- **Call log** (optional, requires a database): outcomes and per-source statuses with timings only. No request body or response payload is stored. The console's activity view reads this log; `total` is capped at 10 000.

Consents and partner keys are owned externally (Exchange Consent Manager and Partner Management respectively) and fetched live per request.

## Rationale

**Use cases as configuration, not code**: each agricultural query pattern (loan profile, subsidy eligibility, etc.) is a YAML file, not a code deployment. This lets operators add or version use cases without touching the service binary — a deliberate operability trade-off that accepts some runtime parsing overhead in exchange for far lower deployment friction for governments configuring new data-sharing programmes.

**Signed envelope protocol instead of OAuth**: the partner API uses JWS-signed request/response envelopes rather than OAuth bearer tokens. This aligns with DCI protocol requirements and provides non-repudiation at the message level — the partner's signature and the Composite's response signature are both verifiable without a session. This is architecturally distinct from the console API (which uses IAM/Keycloak) and is an intentional split: partners are institutions operating DCI-compatible systems, not users with browser sessions.

**No subject data storage**: the Composite's privacy guarantee depends on being stateless with respect to subject data. Storing call outcomes (not data) enables the console's monitoring without creating a secondary registry of sensitive agricultural records. Sources are queried on demand; nothing is cached across requests.

**Three-surface authentication split** (partner envelope / staff IAM / internal in-cluster) cleanly separates the security perimeters for three different callers. The internal surface being network-isolated rather than token-gated reflects that its caller (Consent Manager) is a co-deployed service, not an external institution.

## State and lifecycle

**Use-case lifecycle**: use cases carry a `status` field; `published` is the only status visible in the query surface. Versioned by `name@major` — the describe endpoint resolves the highest published major when no major is specified.

**Per-source query outcomes** (per request, not persisted as row state):
`ok` → `no_record` / `denied` / `unavailable` / `error`

Mandatory sources: any non-`ok` outcome fails the whole request (`source_denied`, `source_unavailable`, `source_error`).
Optional sources: non-`ok` leaves their output fields null; the response status is still 200.

**Consent modes** (determines how the Composite resolves consent on each query):
- `exchange`: the Exchange Consent Manager holds consents; the partner sends a `consent_id`, or omits consent entirely and the CM looks up the consent it holds for this partner+subject+purpose combination.
- Direct: the partner embeds a `consent_jws` — a compact JWS with grants and validity baked in, signed by the partner's key.

The consent mode is a deployment-time setting; a single deployment runs in one mode.

## Dependencies

**Internal (OpenG2P)**:
- Partner Management — use-case policy checks (whether a partner is authorised for a use case) and partner key retrieval for signature verification
- Exchange Consent Manager — consent lookup and template provisioning (exchange consent mode)
- IAM (Keycloak) — console staff authentication, `composite:view` permission
- Audit Manager — optional; the Composite checks `audit.enabled` before writing audit records
- Agricultural registries (Farmer Registry, Crop-Sown Registry, and others) — queried per use-case source definition over DCI

**External**:
- PostgreSQL or compatible — call log (optional; console activity view requires it)
- Kubernetes + Istio (implied by VirtualService references in the chart) — network isolation for the internal endpoint

## Cross-layer flows

- Agri Composite query flow (partner signs request → Composite checks Partner Management policy → checks/resolves consent → fans out to registries over DCI → assembles and signs response) — no flow page exists yet
- Consent template provisioning (Consent Manager's Partner Consent Portal reads `/internal/consent-templates` to offer use-case-based consent forms to subjects) — no flow page exists yet

## Deployment shape

Single service (`composite/backend`), optional staff console UI (`composite/ui/`), Helm chart under `composite/`. Scripts in `scripts/` cover partner smoke-testing and one-time Exchange setup. The database (call log) is optional; the service starts and operates without it. Signing keys are generated at install and exposed via `/.well-known/jwks.json`; no key material is embedded in config.

## Where to read deeper

- [`raw/repos/open-agri-stack/composite/docs/openapi/openapi-composite.json`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/docs/openapi/openapi-composite.json) — full partner and console API spec; canonical source for all endpoint shapes and envelope schemas
- [`raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/api_docs.py`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/backend/src/openg2p_agri_composite/controllers/api_docs.py) — Pydantic models for the signed envelope protocol; defines `QueryRequest`, `QueryMessage`, `UseCaseDescription`, and source-status semantics
- [`raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/consent_template_controller.py`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/backend/src/openg2p_agri_composite/controllers/consent_template_controller.py) — internal consent template surface and its network-isolation logic
- [`raw/repos/open-agri-stack/composite/backend/src/openg2p_agri_composite/controllers/admin_controller.py`](https://github.com/OpenG2P/open-agri-stack/blob/develop/composite/backend/src/openg2p_agri_composite/controllers/admin_controller.py) — console API: PM grant aggregation, data-scope catalogue, activity log shape
