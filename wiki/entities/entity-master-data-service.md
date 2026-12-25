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
  - versioning
  - country-pack
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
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
input_hash: 7b2300b4af43b86b3407a1cc2ac206528dcaaec735577be19cecd91dfb693c7a
---
## Purpose

The Master Data Service is the central reference-data catalogue for the OpenG2P Gen2 stack. It stores and serves country-specific administrative data — the country's geographic hierarchy (regions, districts, villages, etc.) and code lists (gender, education level, crop type, relationship type, programme codes, and so on) — that PBMS, Registry, Bridge, and SPAR all consume. The defining design principle is country-agnosticism: a single Docker image serves any deployment; country-specific data is loaded at install time via a "country pack" rather than being compiled into the image. It enforces a draft-submit-approve-publish lifecycle on every change, so reference data entering production has passed a formal review gate.

## Public surface

Six controller groups, all POST with the OpenG2P request/response envelope (`request_header` + `request_body.request_payload` in; `response_header` + `response_body.response_payload` out; business errors return HTTP 200 with `response_status = "ERROR"` and a code), except the public group which is REST GET:

- **`/geo`** — reads the current published geography (levels and units); writes go into the open draft. Reads require any authenticated caller; mutations require `geo:create|edit|delete`. Read results are cached per worker.
- **`/attributes`** — reads current published code lists and their values; writes go into the draft. Reads require any authenticated caller with optional ATTRIBUTE data-policy filtering; mutations require `referenceData:create|edit|delete`.
- **`/catalogue`** — the versioned surface: ~40 POST endpoints grouped across four sub-tags (datasets, geography, releases, change feed). Exposes draft creation, submission, approval/rejection, publish, versioned reads (by version number, `"latest"`, `"draft"`, `as_of` datetime, or catalogue release code), diffs, crosswalks, boundary uploads, and a change-feed cursor. Approving requires `referenceData:publish` / `geo:publish` and a different identity from the maker (maker-checker), or routes through the AWE integration.
- **`/catalogue/awe`** — AWE integration: list tasks for a request, submit a task decision (both JWT-authenticated), and an HMAC-authenticated callback endpoint that receives AWE webhook events and applies the approval/rejection to the submitted version.
- **`/public`** — anonymous, read-only GET endpoints for opt-in open data. Disabled (returns 404) unless `public_catalogue_enabled` is set. Carries ETag/Last-Modified/304 support, `Cache-Control: public`, `Access-Control-Allow-Origin: *`, and a per-IP token-bucket rate limiter (429 with Retry-After).
- **`/samples`** — sample people and households from the country pack for testing and demos. Paginated, authenticated, explicitly not for production use.

All authenticated endpoints use Keycloak JWTs via `iam_core`. The AWE callback is HMAC-authenticated (`X-Approval-Signature: sha256=HMAC_SHA256(secret, timestamp.body)`). Full path list in [`raw/repos/master-data-service/docs/openapi/openapi-master-data.json`](https://github.com/OpenG2P/master-data-service/blob/develop/docs/openapi/openapi-master-data.json).

## Data model

The service owns two conceptually separate datasets, both subject to the catalogue versioning system:

- **Geography** — a country's administrative hierarchy. Levels (e.g., region → district → village) are country-specific in depth and naming, linked by `parent_level_id`. Units (the actual places) are linked by `parent_level_value_id`. Each geography exists as a sequence of immutable published versions; the current "in-effect" version is what `/geo` reads.
- **Code lists (attributes + values)** — named datasets (gender, crop, etc.) with their entries. Values carry a composite key `(attribute_id, value_id)` because codes like `OTHER` appear across many lists — an important invariant encoded in migration 002 with a comment explaining why. Lists are hierarchical when `is_hierarchical = TRUE`, enabling parent-child value trees. Each list independently versions; the published state is what `/attributes` reads.
- **Releases** — named snapshots that pin a specific version of every list and of geography together (a "catalogue release"). Other services can pin to a release code for reproducibility across a full dataset.
- **Change feed** — a cursor-addressable feed of publish events, allowing downstream consumers to subscribe to changes rather than polling the current state.
- **Samples** — fictional people and households from the country pack for seeding registries during testing. Not versioned; not approved. Loaded separately via `--load samples`.

Migrations live under `scripts/migrations/`; schema files are the authoritative column-level reference.

## Rationale

**Monorepo consolidation**: The README documents that this repo merged three prior repos (`openg2p-gen2-master-data-api`, `openg2p-gen2-master-data-docker`, `openg2p-gen2-master-data-deployment`). The merge co-locates API source, Dockerfile, and Helm chart, eliminating cross-repo version-skew in CI and deployment.

**Dual API surface (`/geo` + `/attributes` alongside `/catalogue`)**: The original `/geo` and `/attributes` endpoints are kept as a backward-compatibility layer for existing consumers. They read the current published state and funnel writes into the open draft, so existing callers continue working while the versioned `/catalogue` surface becomes the preferred path for new integrations.

**Draft-submit-approve-publish with two approval modes**: Reference data errors (a wrong district boundary, a misspelled crop code) affect every downstream system simultaneously. Requiring a formal review gate prevents silent mutations of shared data. The two modes — simple maker-checker via IAM permissions, or AWE for multi-stage workflows — let deployments choose the approval rigour that matches their governance requirements without code changes.

**Country pack / image separation**: Compiling country data into the image would require a different image per country, forcing registry and PBMS images to be rebuilt whenever reference data changed. Separating "image" from "country pack" means one image, deployed and upgraded independently of the data it serves.

**Immutable published versions**: Published versions are immutable (enforced in Postgres per the catalogue controller comments). This means any consumer that pinned to a version number or a catalogue release gets a stable read surface; the change feed delivers additions without invalidating cached reads.

## State and lifecycle

The catalogue draft lifecycle applies independently to each code list and to geography:

```
(none) → OPEN_DRAFT → SUBMITTED → APPROVED → PUBLISHED
                             ↘ REJECTED → (draft discarded or re-opened)
```

- A draft is created automatically from the highest published version when a mutation arrives and no open draft exists.
- `submit_draft` / `submit_geo_draft` locks the draft for review.
- In **permission mode**: the approver calls `approve_draft` / `approve_geo_draft` directly (must be a different identity from the maker — the service enforces `actor.user_id != draft.maker_id`).
- In **AWE mode**: submission triggers an AWE workflow; approval and rejection arrive via the HMAC webhook callback at `/catalogue/awe/callback`. The callback is idempotent on `event_id`.
- Published versions are immutable; the change feed records each publish event for downstream consumers.
- `discard_draft` can abandon an open or submitted draft without publishing it.

## Dependencies

**Internal (OpenG2P stack)**:
- IAM Core (`iam_core`) — JWT verification, `@require_permissions`, `@data_policy` decorator, data-policy filtering on geo and attribute reads
- Approval Workflow Engine (AWE) — optional; required only when `approval_mode = "awe"`. The service calls AWE to list tasks and submit decisions; AWE calls back via HMAC webhook.
- Consumers (not dependencies, but callers): PBMS, Registry, Bridge, SPAR — all read geography and code lists from this service

**External**:
- PostgreSQL — primary data store; published versions are immutable at the DB level
- Redis (or compatible) — in-process cache via `fastapi-cache`; read endpoints on `/geo` and `/attributes` cache per worker
- Keycloak — OIDC/JWT issuer for all authenticated endpoints

## Cross-layer flows

- Country pack load → geography and code list seeding → Registry sample record population — no flow page exists yet
- Code list / geography change → draft lifecycle → AWE approval → publish → change feed → downstream consumers — no flow page exists yet
- [[flow-bridge-spar-resolution]] consumes geography data from this service (address resolution depends on the geo unit hierarchy)

## Deployment shape

Single FastAPI service (`openg2p/master-data-api`). Tagged by branch/git ref in CI; `develop` branch publishes the `:develop` image tag. Helm chart at `deployments/charts/openg2p-master-data` (chart version `0.0.0-develop`). The uninstall script (`scripts/uninstall-master-data.sh`) removes the Helm release, leftover Jobs/Pods, Secrets/ConfigMaps, the PostgreSQL database and role inside `commons-postgresql`, and the PVCs/PVs — revealing that the service uses a named database inside a shared PostgreSQL instance (`commons-postgresql`) and relies on PVCs for persistent volume claims.

The public catalogue guard (`PublicCatalogueGuardMiddleware`) is a ASGI middleware applied at the path prefix `/public` — it enforces the feature flag and rate limit before routing, so a disabled feature reveals nothing beyond a 404.

## Where to read deeper

- [`raw/repos/master-data-service/docs/openapi/openapi-master-data.json`](https://github.com/OpenG2P/master-data-service/blob/develop/docs/openapi/openapi-master-data.json) — full endpoint list, request/response schemas, version-selector semantics
- [`raw/repos/master-data-service/scripts/migrations/002_codelists.sql`](https://github.com/OpenG2P/master-data-service/blob/develop/scripts/migrations/002_codelists.sql) — `g2p_attributes` and `g2p_attribute_values` schema with the composite-key rationale comment
- [`raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_controller.py`](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_controller.py) — catalogue draft lifecycle, versioning constants, approval mode branching
- [`raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_awe_controller.py`](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_catalogue_awe_controller.py) — AWE webhook HMAC validation and idempotency logic
- [`raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_public_catalogue_controller.py`](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_public_catalogue_controller.py) — public catalogue guard middleware, token-bucket rate limiter, ETag/304 implementation
- `raw/repos/master-data-service/deployments/charts/openg2p-master-data` — Helm chart values and resource shape
- `raw/repos/master-data-service/scripts/uninstall-master-data.sh` — teardown script revealing the shared PostgreSQL dependency and PVC pattern
