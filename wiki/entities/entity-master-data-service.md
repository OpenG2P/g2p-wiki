---
title: Master Data Service
type: entity
slug: entity-master-data-service
commit_sha: 6daf634a199e62ecf99338f1e024b1f71474f026
sources:
  - raw/repos/master-data-service/README.md
  - >-
    raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/__init__.py
  - >-
    raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_geo_controller.py
  - >-
    raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_partner_controller.py
related: []
tags:
  - master-data
  - reference-data
  - geo
  - partner
  - gen2
  - fastapi
  - monorepo
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/master-data-service/blob/6daf634a199e62ecf99338f1e024b1f71474f026/README.md
  - >-
    https://github.com/OpenG2P/master-data-service/blob/6daf634a199e62ecf99338f1e024b1f71474f026/master-data-api/src/openg2p_gen2_master_data/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/master-data-service/blob/6daf634a199e62ecf99338f1e024b1f71474f026/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_geo_controller.py
  - >-
    https://github.com/OpenG2P/master-data-service/blob/6daf634a199e62ecf99338f1e024b1f71474f026/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_partner_controller.py
---
## Purpose

The Master Data Service is the shared reference-data layer for the OpenG2P Gen2 platform. It owns and serves two domains of stable, slow-changing data: a hierarchical geographic taxonomy (geo levels and their values) and a partner registry (organisations, agencies, or counterparties referenced by name/ID across the platform). PBMS, the Social Registry, G2P Bridge, and SPAR all consume this service rather than each maintaining their own copy of geo and partner records. The repo was consolidated from three previously separate repos (`openg2p-gen2-master-data-api`, `-docker`, `-deployment`) into a single monorepo.

## Public surface

Five POST endpoints across two controller groups (`/geo`, `/partner`). The API is RPC-shaped — no GET endpoints, no REST resource paths. All request bodies follow a nested envelope structure handled by `RequestResponseHelper`, which wraps both success and error responses uniformly.

Notable aspects of the surface:
- `/geo/get_g2p_geo_levels` and `/geo/get_g2p_geo_level_values` are cached using `fastapi_cache`, keyed on an MD5 hash of the serialised request body. This allows cache hits across identical queries regardless of caller, and the TTL is driven by `cache_expire_seconds` in config.
- `/geo/get_g2p_geo_level_values` is the only endpoint protected by `@require_permissions({})` from `iam_core`. The geo-levels listing endpoints and both partner endpoints appear open (no permission decorator visible in the controller sources).
- The asymmetry — values gated, levels open — suggests geo level values are considered more sensitive or more query-heavy than the level hierarchy itself.

Controller source is at `raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/`.

## Data model

No migration files were present in the structural extraction. From the controller logic, two logical domains are visible:

- **Geo levels** — a tree structure where each level has a `parent_level_id`. Callers fetch either a subtree of levels (`get_g2p_geo_levels` by parent) or the full hierarchy (`get_all_g2p_geo_levels`). Leaf data is fetched via `get_g2p_geo_level_values`, filtered by `level_id` and optionally `parent_level_value_id` — indicating level values are also hierarchical (e.g., region → district → ward).
- **Partners** — a flat list of partner records, retrievable in bulk (`get_all_partners`) or individually by `partner_id` (`get_partner`). No lifecycle state is visible.

The uninstall script (`scripts/uninstall-master-data.sh`) references a dedicated PostgreSQL database and role inside `commons-postgresql`, confirming the service owns its own schema. Read migration files when available for column-level detail.

## Rationale

The consolidation into a monorepo collocates API source, Docker build context, and Helm chart in one place — the Dockerfile is at `docker/master-data-api/Dockerfile` with build context at the repo root (so it can `pip install` the local source). This avoids the coordination overhead of keeping three separately versioned repos in sync on every release. The choice to serve geo and partner data as a dedicated microservice rather than embedding it in PBMS or Registry prevents reference-data drift across platform components that all need a consistent view of geography and partners.

The response caching with MD5-keyed body hashing is a notable design choice: it allows caching POST requests (where standard HTTP caching is not applicable) by treating the request body as the cache key. This is appropriate for reference data that changes infrequently but is queried at high volume across multiple consumers.

Sources are silent on why partner-endpoint auth is absent while geo-level-values is gated — this may be intentional (open reference data) or an oversight. Confidence is medium.

## State and lifecycle

No lifecycle state. The service is read-only from the caller's perspective — it exposes no write endpoints. Data is presumably loaded or managed by an out-of-band process (ETL, admin tooling, or direct DB population). No state machine applies.

## Dependencies

**Internal (OpenG2P consumers):**
- PBMS — consumes geo and partner reference data
- Social Registry — consumes geo hierarchy for beneficiary address fields
- G2P Bridge — consumes reference data for payment routing context
- SPAR — consumes geo data for address resolution

**External:**
- PostgreSQL (`commons-postgresql`) — primary store; the service owns its own database and role
- Redis — inferred from `fastapi_cache` usage with body-hash cache keys; confirmed by the need for a cache backend with TTL semantics
- `iam_core` — provides the `@require_permissions` decorator for the geo-level-values endpoint
- `openg2p_fastapi_common` — base controller and component framework

## Cross-layer flows

No flow pages currently reference this service. It is a dependency of the SPAR address resolution flow (see [[flow-bridge-spar-resolution]]) in that Bridge resolves geo data, but whether it calls this service directly is not confirmed from structural files — no flow page exists yet for that leg.

## Deployment shape

Single API process (`openg2p/master-data-api` Docker image, tagged by branch/git ref). Deployed via Helm chart at `deployments/charts/openg2p-master-data` (chart version `0.0.0-develop` on the develop branch). Helm publishes to the shared `openg2p/openg2p-helm` GitHub Pages chart repo.

The uninstall script (`scripts/uninstall-master-data.sh`) is unusually thorough — it removes the Helm release, leftover hook Jobs/Pods, Secrets/ConfigMaps, the PostgreSQL database and role, and PVCs/PVs. Supports `--dry-run` for preview. This suggests the deployment creates non-trivial persistent state that naive `helm uninstall` would leave behind.

CI runs docker build + push, helm publish, pre-commit linting (per-area configs), and manual release tagging via the shared `openg2p-packaging` workflow.

## Where to read deeper

- `raw/repos/master-data-service/README.md` — repo layout, CI/CD, versioning, uninstall options
- `raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_geo_controller.py` — caching strategy and auth asymmetry between geo endpoints
- `raw/repos/master-data-service/master-data-api/src/openg2p_gen2_master_data/controllers/g2p_partner_controller.py` — partner surface
- `deployments/charts/openg2p-master-data/` (in repo) — Helm values and deployment topology
- `scripts/uninstall-master-data.sh` (in repo) — teardown sequence reveals what persistent resources the service creates
