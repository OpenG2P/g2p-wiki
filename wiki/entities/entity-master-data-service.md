---
title: Master Data Service
type: entity
slug: entity-master-data-service
commit_sha: 139fd47bd14d0901edbde9f9d37bda4d5f4acbfe
sources:
  - raw/repos/master-data-service/README.md
  - raw/repos/master-data-service/docs/openapi/openapi-master-data.json
  - raw/repos/master-data-service/scripts/migrations/002_codelists.sql
  - >-
    raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/__init__.py
  - >-
    raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_attribute_controller.py
  - >-
    raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_awe_controller.py
  - >-
    raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_controller.py
  - >-
    raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_geo_controller.py
  - >-
    raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_public_catalogue_controller.py
  - >-
    raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_sample_controller.py
related: []
tags:
  - master-data
  - reference-data
  - geography
  - catalogue
  - fastapi
  - python
  - openg2p-gen2
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/master-data-service/blob/139fd47bd14d0901edbde9f9d37bda4d5f4acbfe/README.md
  - >-
    https://github.com/OpenG2P/master-data-service/blob/139fd47bd14d0901edbde9f9d37bda4d5f4acbfe/docs/openapi/openapi-master-data.json
  - >-
    https://github.com/OpenG2P/master-data-service/blob/139fd47bd14d0901edbde9f9d37bda4d5f4acbfe/scripts/migrations/002_codelists.sql
  - >-
    https://github.com/OpenG2P/master-data-service/blob/139fd47bd14d0901edbde9f9d37bda4d5f4acbfe/master-data-api/src/openg2p_gen2_master_data/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/master-data-service/blob/139fd47bd14d0901edbde9f9d37bda4d5f4acbfe/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_attribute_controller.py
  - >-
    https://github.com/OpenG2P/master-data-service/blob/139fd47bd14d0901edbde9f9d37bda4d5f4acbfe/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_awe_controller.py
  - >-
    https://github.com/OpenG2P/master-data-service/blob/139fd47bd14d0901edbde9f9d37bda4d5f4acbfe/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_controller.py
  - >-
    https://github.com/OpenG2P/master-data-service/blob/139fd47bd14d0901edbde9f9d37bda4d5f4acbfe/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_geo_controller.py
  - >-
    https://github.com/OpenG2P/master-data-service/blob/139fd47bd14d0901edbde9f9d37bda4d5f4acbfe/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_public_catalogue_controller.py
  - >-
    https://github.com/OpenG2P/master-data-service/blob/139fd47bd14d0901edbde9f9d37bda4d5f4acbfe/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_sample_controller.py
input_hash: 67b1059d33e8351cd526c2b19d04226531e2c0e66a8c6fb2ada8f7eb199f917c
---
## Purpose

The Master Data Service is the OpenG2P Gen2 platform's authoritative source for country-specific reference data: the administrative geography hierarchy (regions, districts, villages, etc.) and all code lists (gender, education level, crop type, relationship type, programme codes, and so on). It serves PBMS, the Social Registry, Bridge, and SPAR — any component that needs to validate a coded value or resolve an address unit by p-code at runtime. Rather than baking country data into each consumer's container image, the service loads a "country pack" once at deployment, making a single image deployable across any country. It exposes this data as a versioned, approval-gated catalogue so that updates to reference data follow a controlled draft-and-approve lifecycle rather than live-editing a shared database.

## Public surface

82 operations in 7 groups, split 66 POST / 16 GET. All POST endpoints follow the OpenG2P request-response envelope (`request_header` + `request_body.request_payload` in; `response_header` + `response_body.response_payload` out); a business error returns HTTP 200 with `response_header.response_status = "ERROR"` and an error code rather than a 4xx. All POST endpoints require a Keycloak access token; write operations additionally require fine-grained permissions.

**Group breakdown:**
- `/geo` (8 ops) — the legacy geography surface: read the current published hierarchy, write into the open draft. Reads require auth only; writes need `geo:create|edit|delete`. Worker-level cached reads with data-policy filtering.
- `/attributes` (8 ops) — the legacy code-list surface: same pattern as `/geo`. Read permissions: auth only; write permissions: `referenceData:create|edit|delete`.
- `/catalogue` (45 ops) — the full versioned catalogue API: list and geo versions, drafts, diffs, releases, crosswalks, boundary uploads, change feed. The authoritative surface for new integrations. Approval requires `referenceData:publish` / `geo:publish` by a **different person** from the draft's author (permission mode), or routes through AWE (awe mode).
- `/catalogue — AWE` (3 ops) — integration bridge to the Approval Workflow Engine: list tasks for a request, submit a task decision, and an HMAC-authenticated callback endpoint (`/catalogue/awe/callback`) that publishes or rejects a version when AWE resolves.
- `/samples` (2 ops) — read-only access to demo individuals and households loaded from the country pack. Explicitly not for production use; empty unless samples were loaded.
- `/public` (15 ops, GET only) — anonymous, read-only endpoints for datasets and geography that an administrator has flagged as public. Feature-flagged off by default (404 for all `/public` paths while disabled). Carries `ETag`, `Last-Modified`, `Cache-Control: public`, and `Access-Control-Allow-Origin: *`; enforces a per-IP token-bucket rate limit (429 with `Retry-After`).
- `ping` (1 op) — health check.

The `/geo` and `/attributes` groups are explicitly kept for backward compatibility with existing consumers; they read the current published version and funnel writes into the open draft. New integrations should use `/catalogue` directly.

Full path and schema details in [`docs/openapi/openapi-master-data.json`](https://github.com/OpenG2P/master-data-service/blob/develop/docs/openapi/openapi-master-data.json).

## Data model

The service owns two distinct data domains backed by PostgreSQL.

**Geography** (`g2p_geo_*` tables, managed by an earlier migration): a tree of administrative levels (level id, mnemonic, parent level id) and the units at each level (p-codes, names, parent unit, coordinates). The tree depth and node names are country-specific — consumers walk `parent_level_id` rather than hard-coding depth. The catalogue layer wraps this in versioned geography drafts and published versions; the legacy `/geo` surface always reads the published version in effect.

**Attributes / code lists** (`g2p_attributes`, `g2p_attribute_values`, from [`scripts/migrations/002_codelists.sql`](https://github.com/OpenG2P/master-data-service/blob/develop/scripts/migrations/002_codelists.sql)): `g2p_attributes` is the catalogue of datasets (each identified by `attribute_id`); `g2p_attribute_values` holds the entries with a composite primary key `(attribute_id, value_id)` because codes like `OTHER` appear in many different lists. `parent_value_id` supports hierarchical lists. Both tables are write-once at the logical level: once a `value_code` is published it cannot be changed (`G2P-CAT-CODE-IMMUTABLE`), enforced by the service layer.

**Catalogue versioning layer** (tables not visible in the provided migrations, but driven by `G2PCatalogueListService`, `G2PCatalogueGeoService`, `G2PCatalogueReleaseService`, `G2PCatalogueFeedService`): tracks list versions and geography versions as separate entities with draft/submitted/published/rejected states, approval metadata (actor as stable Keycloak `sub`, not display name), and an append-only change feed.

**Samples** (separate tables, opt-in at load time): synthetic individuals and households from the country pack, used to seed test registries. Not versioned or approval-gated.

See [`scripts/migrations/002_codelists.sql`](https://github.com/OpenG2P/master-data-service/blob/develop/scripts/migrations/002_codelists.sql) for the attribute table schema; the geo and catalogue versioning tables are managed by other migrations in the same directory.

## Rationale

**Monorepo consolidation.** The service was split across three repos (`master-data-api`, `master-data-docker`, `master-data-deployment`). Merging them eliminates the coordination overhead of keeping API changes in sync with their image build and Helm chart, and allows a single CI pipeline to gate all three artefacts on the same commit.

**Country pack instead of baked-in data.** The original design compiled country data (geography, code lists) into each service image, which prevented one image from serving multiple countries. The country pack model — load data at install time from an external dataset — was introduced so that a single `openg2p/master-data-api:develop` image is country-neutral.

**Versioned catalogue with approval workflow.** Live-editing shared reference tables caused uncoordinated changes to reach all consumers immediately. Introducing draft → submitted → approved → published lifecycle with immutable published versions gives operators a change-management window, an audit trail (actor by stable `sub`), and rollback capability via version selectors. The dual approval modes (permission-mode maker-checker vs. AWE delegation) accommodate deployments that do or do not have the full Approval Workflow Engine deployed.

**Legacy `/geo` and `/attributes` endpoints retained.** Existing consumers in PBMS and Registry were built against those endpoints. Rather than forcing a migration cut-over, the service keeps them as a stable shim that reads the current published version and routes writes into the draft. This is explicitly documented as a backward-compatibility measure; the expectation is new integrations use `/catalogue`.

**Worker-level cache, not distributed.** Read endpoints use `fastapi-cache` keyed on request body hash and data-policy mnemonics, cached per worker process. This avoids a Redis dependency for the reference data use-case (infrequent writes, many identical reads) while still allowing per-data-policy segmentation.

**Public catalogue as opt-in.** Country packs may contain data appropriate for public consumption (administrative boundaries, public programme lists). The `/public` surface is off by default to avoid unintended data exposure; enabling it requires an explicit config flag and administrator-level marking of individual datasets.

## State and lifecycle

The service maintains parallel but structurally identical state machines for **list versions** and **geography versions**:

```
(none) → DRAFT
DRAFT  → SUBMITTED   (submit_draft / submit_geo_draft; records maker identity)
SUBMITTED → PUBLISHED  (approve_draft / approve_geo_draft in permission mode;
                        or AWE callback event "request_approved")
SUBMITTED → REJECTED   (approve_draft with reject decision;
                        or AWE callback "request_rejected" / "request_cancelled")
DRAFT  → DISCARDED   (discard_draft / discard_geo_draft)
```

Approval in permission mode requires `referenceData:publish` / `geo:publish` and that the approver's `sub` differs from the submitter's `sub` (maker-checker). In AWE mode, the `/catalogue/awe/callback` endpoint receives a webhook signed with HMAC-SHA256; the service validates the signature, checks idempotency by `event_id`, and transitions the version. Published versions are immutable at the database level (enforced in Postgres). Version selectors (`version`, `as_of`, `release`) let consumers pin reads to any published snapshot.

Releases are named bundles that pin specific list versions and a geography version together — a consumer can request data `at release "2025-Q1"` and get a fully consistent cross-dataset snapshot.

## Dependencies

**Internal (OpenG2P):**
- Consumed by PBMS, Social Registry, Bridge, and SPAR for geo and reference data lookups.
- [[flow-bridge-spar-resolution]] — Bridge reads geo units from this service during address resolution.
- AWE (Approval Workflow Engine) — optional integration for the maker-checker approval path.

**External:**
- **PostgreSQL** — primary data store for all tables; published versions are write-protected at the DB level.
- **Keycloak** — JWT authentication via `iam_core`; actor identity (`sub`) used for maker-checker enforcement.
- **`iam_core`** — `@require_permissions` and `@data_policy` decorators gate all POST endpoints; data-policy filtering is applied at the service level to geo units and attribute values.
- **`openg2p_fastapi_common`** — base controller, standard envelope schemas (`G2PResponseHeader`, `G2PPaginationResponse`).
- **`fastapi_cache`** — worker-level cache for read-heavy geo and attribute endpoints.

## Cross-layer flows

- [[flow-bridge-spar-resolution]] — Bridge queries geo levels and units from this service during SPAR address resolution.
- Registry and PBMS populate their attribute dropdowns and validate coded fields against this service — no flow page exists yet.
- Country pack load (install-time seeding of geography and code lists into the service's database) — no flow page exists yet.

## Deployment shape

Three artefacts from one monorepo:

- **Docker image** `openg2p/master-data-api` — built from `docker/master-data-api/Dockerfile` with the repo root as build context; tagged with the git ref (`develop` → `:develop`).
- **Helm chart** `openg2p-master-data` under `deployments/charts/`; version `0.0.0-develop`. Published to `openg2p/openg2p-helm` (GitHub Pages) by the `helm-publish.yml` workflow.
- **Teardown script** `scripts/uninstall-master-data.sh` removes the Helm release, leftover Jobs/Pods, Secrets/ConfigMaps, the PostgreSQL database and role inside `commons-postgresql`, and PVCs/PVs. Supports `--dry-run` and prompts for confirmation.

Single-service deployment backed by one PostgreSQL database. No message broker dependency — all interactions are synchronous HTTP except the AWE callback webhook.

## Where to read deeper

- [`docs/openapi/openapi-master-data.json`](https://github.com/OpenG2P/master-data-service/blob/develop/docs/openapi/openapi-master-data.json) — full OpenAPI 3.1 spec: all 82 operations, request/response schemas, error codes, permission strings.
- [`scripts/migrations/002_codelists.sql`](https://github.com/OpenG2P/master-data-service/blob/develop/scripts/migrations/002_codelists.sql) — attribute and attribute-value table DDL with commentary on the composite key rationale.
- [`master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_controller.py`](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_controller.py) — the full versioned catalogue surface: list, geo, release, and feed route registration with approval-mode branching logic.
- [`master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_awe_controller.py`](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_awe_controller.py) — AWE webhook integration: HMAC signature validation, idempotency pattern, artifact type conventions.
- [`master-data-api/src/openg2p_gen2_master_data/controllers/g2p_public_catalogue_controller.py`](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_public_catalogue_controller.py) — public catalogue guard middleware, token-bucket rate limiter, ETag/cache-control logic.
- `deployments/charts/openg2p-master-data/` — Helm chart values and templates for production deployment configuration.
