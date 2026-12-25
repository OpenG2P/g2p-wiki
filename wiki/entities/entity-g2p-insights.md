---
title: G2P Insights
type: entity
slug: entity-g2p-insights
commit_sha: f5518e6a5bede140f180a9777b587a9bbee56e31
sources:
  - raw/repos/g2p-insights/README.md
  - raw/repos/g2p-insights/docs/architecture.md
  - raw/repos/g2p-insights/docs/catalog-format.md
  - raw/repos/g2p-insights/docs/connecting-to-the-new-registry.md
  - raw/repos/g2p-insights/docs/dashboards-embedded.md
  - raw/repos/g2p-insights/docs/insight-onboard.md
  - raw/repos/g2p-insights/docs/llm-prompts.md
  - raw/repos/g2p-insights/docs/master-data-service-changes.md
  - raw/repos/g2p-insights/docs/onboarding-new-registry.md
  - raw/repos/g2p-insights/docs/pii-strategy.md
  - raw/repos/g2p-insights/helm/README.md
  - raw/repos/g2p-insights/helm/openg2p-insights/Chart.yaml
  - raw/repos/g2p-insights/helm/openg2p-insights/app-readme.md
  - raw/repos/g2p-insights/helm/openg2p-insights/questions.yaml
  - >-
    raw/repos/g2p-insights/helm/openg2p-insights/templates/backend-deployment.yaml
related: []
tags:
  - analytics
  - insights
  - dashboards
  - llm
  - pii
  - superset
  - natural-language-query
  - maps
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/README.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/docs/architecture.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/docs/catalog-format.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/docs/connecting-to-the-new-registry.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/docs/dashboards-embedded.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/docs/insight-onboard.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/docs/llm-prompts.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/docs/master-data-service-changes.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/docs/onboarding-new-registry.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/docs/pii-strategy.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/helm/README.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/helm/openg2p-insights/Chart.yaml
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/helm/openg2p-insights/app-readme.md
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/helm/openg2p-insights/questions.yaml
  - >-
    https://github.com/OpenG2P/g2p-insights/blob/f5518e6a5bede140f180a9777b587a9bbee56e31/helm/openg2p-insights/templates/backend-deployment.yaml
input_hash: e2bf16a1aa2aa4bf917d85162faee9d554c019b08fcc05246d73955648e0ec69
---
## Purpose

G2P Insights is the analytics surface for OpenG2P registries — a per-country deployment that lets non-technical administrators, analysts, and data scientists explore registry data through three surfaces: governed dashboards (Apache Superset embedded in-shell), drill-down geographic maps (an Evidence static site rebuilt from reporting views), and an AI-assisted ad-hoc query tab where natural-language questions are translated to safe, user-visible SQL and executed against PII-stripped views. It sits above the registry's PostgreSQL database, enforcing a layered PII boundary between the raw registry tables and what analysts can see, and integrates with the existing OpenG2P Master Data Service for geographic hierarchy.

## Public surface

The backend exposes a REST API mounted at `/v1/insight/`. Visible endpoint groups from the documentation:

- **Dashboards** (`/v1/insight/dashboards`) — list Superset dashboards visible to the service account, enable embedding on individual dashboards, and mint short-lived guest tokens the frontend SDK uses to render embedded iframes.
- **Ask** (`/v1/insight/ask`) — the NL-to-SQL entry point. Accepts a question, runs the full PII-filter → LLM tool-use → SQL-plan → cost-gate → execute → k-anonymity pipeline, and returns SQL + result rows + chart recommendation.
- **Catalog** (`/v1/insight/catalog`, `/v1/insight/catalog/reload`) — introspect the operational schema catalog; hot-reload it after a file change.

No machine-readable OpenAPI spec was present in the ingested files. The LLM tool-use loop exposes four named tools to the model (`get_schema`, `get_exchange_rate`, `get_geo_levels`, `propose_intent`); these are internal to the LLM service and not part of the external HTTP surface.

One non-obvious constraint: when `global.llmEnabled` is false the `/ask` endpoint returns 503 and the Ask tab is hidden. All other surfaces (Dashboards, Maps, Catalog, Audit) continue to work. This makes the LLM dependency opt-in at the deployment level.

## Data model

G2P Insights owns two schemas inside the registry's PostgreSQL database:

- **`insight_safe` schema** (created by onboarding, not by the app) — holds PII-safe views and optional materialized views over the registry's raw tables. Only `safe` and `quasi` columns are exposed; `pii` columns are excluded at view creation time. The `insight_ai` Postgres role has `SELECT` on these views and nothing else. This schema is the analytical boundary — the LLM-generated SQL can only name objects visible to this role.
- **`insight` schema** (owned and migrated by the app via Alembic) — holds the application's own state: `audit_log` (every query executed, by whom, with the generated SQL and row count), `chat_session` (multi-turn conversation state for the Ask tab), and saved chart metadata for the Superset authoring flow.

The **schema catalog** (`schema.yaml`, read from `INSIGHT_CATALOG_PATH`) is the third leg: a per-deployment YAML that maps safe-view columns to PII classifications, enum values, indexed columns, unit annotations, and materialized-view hints. It is what the LLM retrieves schema context from (pgvector similarity search over table/column descriptions), and what the SQL planner uses to constrain generated queries to `safe_views` only. It is not stored in Postgres — it is a file, mounted via ConfigMap in Kubernetes.

Point at migration files and the catalog format spec for column-level detail: [`raw/repos/g2p-insights/docs/catalog-format.md`](https://github.com/OpenG2P/g2p-insights/blob/develop/docs/catalog-format.md).

## Rationale

Several design decisions are explicitly documented and worth preserving:

**Superset is not bundled.** The Helm chart deliberately excludes Superset as a dependency. The comment in `Chart.yaml` captures the reason: bundling meant installing Insights stood up a *second* dashboard engine beside whatever Superset the environment already ran — two metadata databases, two versions to keep aligned, dashboards landing in whichever instance happened to be configured. The chart instead requires a `global.supersetUrl` pointing at the existing instance.

**One country per deployment.** An explicit architectural decision documented in [`docs/master-data-service-changes.md`](https://github.com/OpenG2P/g2p-insights/blob/develop/docs/master-data-service-changes.md). Consequence: no `country_code` column is needed anywhere; the geo hierarchy is global to the deployment. Multi-country roll-ups are an aggregation *across* deployments, not a schema concern.

**PII boundary is enforced at the Postgres role level, not just in application code.** The `insight_ai` role has `SELECT` on `insight_safe.*` views only. Even if the LLM were manipulated into generating a query against a raw PII table, the role would receive a permission error. This is defense-in-depth: the application also validates SQL before execution, but the role boundary is the hard stop.

**Generated SQL is always shown to the user.** Transparency over convenience — analysts can verify what ran before trusting the result.

**Air-gapped LLM is deferred to v2.** The MVP requires a cloud LLM (Anthropic Claude via OpenRouter). Deployments that cannot call a cloud model set `global.llmEnabled=false` and lose only the Ask tab.

**The `insight_safe` schema is created by the `insight-onboard` CLI, not by Alembic.** The safe layer belongs to the DBA/onboarding process, not to the application's migration lifecycle. This separates the concerns: schema changes in the registry require a re-run of `insight-onboard`, not an application migration.

## State and lifecycle

The primary state machine is in the **dashboard embedding lifecycle**:

`Embed not enabled` → (operator clicks "Enable embedding" or calls `POST /dashboards/{id}/enable-embedding`) → `Embed-ready` (has an `embedded_uuid`, can mint guest tokens)

Guest tokens are ephemeral: they expire after ~5 minutes; the Superset embedded SDK auto-refreshes them by calling the backend's embed-token endpoint on its own schedule.

The **LLM feature flag** (`global.llmEnabled`) is a deployment-level boolean. It does not migrate state — toggling it off renders the Ask tab inoperable and returns 503 from `/ask`; existing audit log rows are unaffected.

The **maps surface** has a build lifecycle driven by a CronJob:
`Image-bundled content` → (CronJob fires, readiness view has rows) → `Registry-specific built content`
The gate checks that the reporting view (`insightMaps.build.readyView`) has rows, not just that it exists, because the views are created before data arrives and an existence-only check would publish an empty map silently.

## Dependencies

**Internal (OpenG2P stack):**
- OpenG2P registries (e.g. farmer-registry, NSR) — the data source; Insights reads their `insight_safe` views
- Apache Superset — assumed pre-deployed; Insights embeds it and mints guest tokens against it via service-account credentials
- OpenG2P Master Data Service — provides the geographic hierarchy (`/geo/*` endpoints) for drill-down maps and geo filters
- `openg2p-fastapi-common` — base FastAPI framework the backend is built on (same pattern as audit-manager)
- `openg2p-audit-manager` — Helm chart shape is modelled on this; audit integration with the central audit service is deferred post-MVP

**External:**
- PostgreSQL — single database; both `insight_safe` and `insight` schemas live here
- Anthropic Claude (via OpenRouter) — cloud LLM for NL-to-SQL; required when `global.llmEnabled=true`
- Presidio + spaCy — local PII detection; runs before any user text reaches the cloud LLM
- pgvector — PostgreSQL extension used for semantic retrieval over schema catalog descriptions
- pandas / scipy — analytics engine for the Expert Lab statistical functions
- Evidence — static site framework for the Maps surface; built by a Kubernetes Job/CronJob from reporting view data
- OpenG2P Helm common chart (v2.30.0) and postgres-init (v1.1.0–1.2.0) — chart dependencies

## Cross-layer flows

- NL query → PII filter → LLM tool-use → SQL plan → cost gate → execute → k-anonymity → response — no flow page exists yet
- Dashboard embedding: Insight UI → backend guest-token mint → Superset → iframe — no flow page exists yet
- Registry onboarding via `insight-onboard` CLI: scan → propose → review → apply (DDL + role + catalog + Helm overlay) → audit — no flow page exists yet

## Deployment shape

Two services from one Helm chart (`helm/openg2p-insights`): a FastAPI **backend** and a React/TypeScript **frontend**, plus a Kubernetes Job/CronJob for the Evidence **maps build**. The backend Deployment/Service/VirtualService is rendered by the `common` subchart (same pattern as `openg2p-audit-manager`); the frontend uses an inline Deployment template. The maps surface is an Nginx pod serving a static site rebuilt on a schedule.

Config is split across three ConfigMaps: `configmap-app.yaml` (runtime config at `/app/config/config.yaml`), `configmap-catalog.yaml` (the schema catalog trio: `schema.yaml`, `pii_recognizers.yaml`, `viz_templates.yaml` at `/app/catalog/`). The catalog ConfigMap checksum is annotated on the backend pod spec, so an edited catalog rolls the pods automatically.

Superset is explicitly *not* deployed by this chart — it must already exist. Keycloak integration is not yet wired; the app currently has no auth and must stay behind an internal gateway.

Point at `helm/openg2p-insights/` for values files, VirtualService templates, and the maps-build wait logic.

## Where to read deeper

- [`raw/repos/g2p-insights/README.md`](https://github.com/OpenG2P/g2p-insights/blob/develop/README.md) — canonical architecture diagram, full PII layering description, cost gate and k-anonymity parameters, all core data flows
- [`raw/repos/g2p-insights/docs/catalog-format.md`](https://github.com/OpenG2P/g2p-insights/blob/develop/docs/catalog-format.md) — schema catalog YAML format; column classification tags (`pii`/`quasi`/`safe`), materialized view conventions, safe_views allow-list
- [`raw/repos/g2p-insights/docs/insight-onboard.md`](https://github.com/OpenG2P/g2p-insights/blob/develop/docs/insight-onboard.md) — the `insight-onboard` CLI: scan/apply/audit subcommands, the six-layer PII classifier, extension-led vs heuristic-led scan modes
- [`raw/repos/g2p-insights/docs/dashboards-embedded.md`](https://github.com/OpenG2P/g2p-insights/blob/develop/docs/dashboards-embedded.md) — Superset embedding flow; guest token lifecycle; CORS and RLS configuration
- [`raw/repos/g2p-insights/docs/master-data-service-changes.md`](https://github.com/OpenG2P/g2p-insights/blob/develop/docs/master-data-service-changes.md) — proposed MDS schema additions (pcode, boundary_uri, versioning, i18n) required before the maps choropleth can be trusted
- [`raw/repos/g2p-insights/docs/pii-strategy.md`](https://github.com/OpenG2P/g2p-insights/blob/develop/docs/pii-strategy.md) — Postgres role hardening DDL; adding country-specific Presidio recognizers
- [`raw/repos/g2p-insights/helm/openg2p-insights/Chart.yaml`](https://github.com/OpenG2P/g2p-insights/blob/develop/helm/openg2p-insights/Chart.yaml) — Helm dependencies and the rationale comments for what was deliberately excluded
- [`raw/repos/g2p-insights/helm/openg2p-insights/questions.yaml`](https://github.com/OpenG2P/g2p-insights/blob/develop/helm/openg2p-insights/questions.yaml) — full Rancher install-form config surface (all configurable parameters with defaults)
