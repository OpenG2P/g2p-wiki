---
title: Creating a New Platform Service
type: source
slug: source-gitbook-platform-platform-services-creating-a-new-service
sources:
  - gitbook/platform/platform-services/creating-a-new-service.md
related: []
tags:
  - platform-services
  - build-guide
  - conventions
  - fastapi-common
  - helm
  - keycloak
  - iam
  - ci-cd
  - partner-management
  - awe
  - audit-manager
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 5f9b353211d7f02d0c038f44abd2bb066fa802fd7d969677d029fe434031028d
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/creating-a-new-service
---
## Origin

GitBook page at `platform/platform-services/creating-a-new-service.md` — a prescriptive build guide for creating new OpenG2P platform/backend services following the same conventions as Consent Manager, Partner Management, AWE, G2P Bridge, Audit Manager, Master Data Service, and the OpenAgriStack Composite.

## Summary

This document is a requirements-level build guide (and AI prompt) for new OpenG2P platform services. It specifies naming conventions derived from a hyphenated service slug, mandates building on `openg2p-fastapi-common` with async Postgres and idempotent migrations, and defines a four-audience API split (staff, beneficiary, agent, partner) each with its own Keycloak realm or partner-key trust model. The guide covers integration patterns for Keycloak client provisioning, Partner Management key/policy caching, the Approval Workflow Engine, and Audit Manager, plus deployment requirements including a single Helm chart with per-audience Deployments, non-root container images, CPU-only HPAs, CronJob-based scheduling, and an in-cluster sanity test job. It enforces a central CI pipeline for versioning Docker images and Helm charts in lockstep, and requires all documentation to live in GitBook rather than local READMEs. The newest services (MDS, OpenAgriStack Composite) are the authoritative exemplars for current practice; older services (CM, PM, AWE) predate some rules and should not be used as the sole reference.

## Key claims

- All naming (repo, Python package, env prefix, Docker image, Helm chart, Postgres DB, Keycloak clients/roles, REST prefix) must be derived consistently from one hyphenated **service slug**.
- New services must NOT use existing naming exceptions: CM/PM/MDS publish images without `openg2p-` prefix; PM's chart is named `partner-management`; charts sit in non-standard folders — do not copy these.
- The backend must be built on `openg2p-fastapi-common`: `BaseSettings`, `BaseInitializer`, `BaseController`, `BaseService`, async Postgres engine, `model.create_migrate()` for initial schema, idempotent `ALTER TABLE … ADD COLUMN IF NOT EXISTS` for subsequent migrations.
- Migrations must be idempotent and safe to run concurrently from multiple replicas; Dockerfile `CMD` must be `migrate && exec gunicorn …` so a failed migration stops the pod.
- The API image must run as non-root, uid/gid **1001**, bind on port >1024, with a restricted pod `securityContext` (`runAsNonRoot`, drop ALL caps, no priv-esc, `seccompProfile: RuntimeDefault`); `readOnlyRootFilesystem: true` is added last with `emptyDir` mounts. Existing CM/PM/MDS images still run as root — do not copy them.
- Worker count must be read from `<PREFIX>_NO_OF_WORKERS` set by the chart, not hardcoded.
- Up to four API audiences (staff/beneficiary/agent/partner) are supported; partner API carries **no Keycloak** — trust is partner-signed payload verified against PM keys with replay guard; each audience is a separate Deployment+Service+VirtualService inside **one chart**.
- Keycloak provisioning uses the chart's `keycloak-init` dependency with **released** versions (e.g. `1.2.0`), never `0.0.0-develop.N` builds.
- New staff consoles log in through the IAM staff portal API (not `keycloak-js`), require an IAM registration Job (`iamRegister`) shipping `files/iam-registration/payload.json`, with `runAsHook` defaulting to `true` but set `false` in umbrella charts.
- Cross-service role grants must target the **correct Keycloak client** (the target service's client, not the caller's); wrong client name silently 403s.
- Partner key fetch from PM must be **fail-closed on 404**, cached with soft TTL (respect `Cache-Control: max-age`), hard TTL (serve last-known-good during PM outage then fail closed), negative cache, unknown-kid refresh (rate-limited), and single-flight. Use `PartnerMgmtKeyStore` from `openg2p_fastapi_common.crypto` (1.2.x) or `openg2p_fastapi_common.utils.crypto` (develop).
- AWE integration must be **opt-in** (`<PREFIX>_AWE_ENABLED`, default false); approval policies are registered out-of-band by an operator; the sanity e2e must be AWE-aware (gated action stays `pending`).
- Audit Manager integration must be non-blocking (background send, no request failure on Audit Manager errors); configured via `<PREFIX>_AUDIT_MANAGER_URL`.
- Signing artifacts uses asymmetric **PKCS#12 (.p12)** key with JWKS published at `/.well-known/jwks.json`; a demo key must be loudly flagged and replaceable.
- **One Helm chart** per service (`openg2p-<slug>`, at `deployment/charts/openg2p-<slug>/`) with `global.baseDomain` defaulting to `'{{ .Values.global.namespace | default .Release.Namespace }}.openg2p.org'`; every hostname, cookie domain, and CORS origin derives from it.
- Images and chart are versioned by the **central reusable CI workflow**; the new repo supplies only a ~40-line caller stub. `Chart.yaml` holds placeholder `version: 0.0.0-develop`; `values.yaml` image tags are placeholders — CI injects real versions. No per-artifact path filters.
- A `.pre-commit-config.yaml` (pre-commit-hooks, pyupgrade, black at 110 chars, ruff linter only) and a separate `pre-commit.yml` CI workflow are required.
- HPA must be **CPU-only** (memory HPA causes runaway scale-up in Python); scheduled work runs as a **CronJob**, not an in-process timer.
- An in-cluster **sanity test job** (separate pytest image, Helm hook) with smoke+contract tests always enabled and opt-in e2e (`runE2e`); test data tagged `TEST_` throughout; `failOnError: true` by default.
- A full **uninstall script** (`deployment/scripts/uninstall-<slug>.sh`) covering Helm uninstall, DB/role drop, and leftover resource sweep is required.
- All documentation goes in **GitBook only** (no content in local READMEs); the OpenAPI spec is generated by `scripts/generate_openapi.py` into `docs/openapi/` and embedded in GitBook via `openapi-operation` blocks pointing at raw GitHub URLs.
- For Vite-based consoles, a single combined VirtualService serves both the staff API and UI on one host (no CORS); Next.js consoles get their own hostname and proxy API calls server-side.

## Terminology introduced

- **Service slug** — the hyphenated short name from which all identifiers (repo, package, image, chart, DB, Keycloak clients, route prefix) are derived.
- **Base Domain** — the Helm value `global.baseDomain` from which every hostname, cookie domain, and CORS origin is derived; defaults to `<namespace>.openg2p.org`.
- **API audience** — one of four groups (staff, beneficiary, agent, partner) each with its own auth model and Kubernetes Deployment.
- **`runAsHook`** — chart values flag controlling whether the IAM registration Job runs as a Helm hook (`post-install,post-upgrade`) or as a regular resource; set `false` in umbrella charts.
- **Nuance checklist** — the final section of this guide enumerating ~20 binary checks that must pass before shipping a new service.
- **`PartnerMgmtKeyStore`** — framework utility in `openg2p_fastapi_common.crypto` (1.2.x) or `openg2p_fastapi_common.utils.crypto` (develop) implementing the full partner key fetch-and-cache discipline.
- **Demo key** — a shipped-for-testing PKCS#12 signing key that must be loudly flagged (distinctive `kid`, boot warning) and replaced for production.
- **`TEST_` tag** — naming prefix convention for all data created by the sanity suite, making it unmistakable and easy to purge.
- **Central reusable CI workflow** — the shared GitHub Actions workflow that versions and publishes Docker images and Helm charts in lockstep; new repos supply only a ~40-line caller stub.
- **IAM registration Job (`iamRegister`)** — Helm Job that pushes `files/iam-registration/payload.json` to the IAM staff portal API to register the application, its tile, permissions, and roles.

## Cross-references

- Consent Manager — most complete worked example of every pattern; reference exemplar for the audience split, AWE integration, Helm chart structure
- Partner Management — exemplar for partner key/policy integration; source of `PartnerMgmtKeyStore`; holds partner signing keys and access policies
- Approval Workflow Engine (AWE) — shared approval service; integrated opt-in via callback webhook with HMAC-signed decisions
- Audit Manager — centralized tamper-evident compliance log; integrated as a non-blocking CloudEvents forwarder
- Master Data Service (MDS) — newer exemplar showing IAM staff login, Base Domain, non-root image, pre-commit, OpenAPI generation
- OpenAgriStack Composite — newest exemplar; authoritative reference for non-root image, restricted securityContext, IAM login pattern
- G2P Bridge — reference service (no dedicated docs cited)
- Identity & Access Management (IAM) — Keycloak-based platform IAM; defines staff/beneficiary/agent realms and the staff portal API
- openg2p-fastapi-common — the mandatory backend framework (`BaseSettings`, `BaseController`, `BaseService`, `BaseInitializer`, async ORM)
- Helm & Docker Versioning Strategy and CI — the central CI pipeline and versioning contract
- Staff Portal Application Registration — IAM registration endpoint used by `iamRegister` Job
- OpenG2P branding repo — holds brand assets and design tokens (yellow `#F5BB1A`, black `#061327`, orange `#F07B1A`; Roboto/Roboto Slab fonts)

## Notes for synthesis

- The guide explicitly calls out that **older services (CM, PM, AWE) predate several rules** (non-root images, IAM staff login, `keycloak-init` released versions, naming conventions) and should not be used as sole exemplars — the entity pages for those services should not inherit rules from this guide retroactively without verification.
- The guide references a broken GitBook link for Staff Portal Application Registration (`/broken/pages/5CcBdQgnXlNM2WnBYXnZ`) — that page is missing or the link is stale; flag as a gap.
- The guide says `PartnerMgmtKeyStore` moved between `openg2p_fastapi_common.crypto` (1.2.x) and `openg2p_fastapi_common.utils.crypto` (develop) — the import path is version-dependent and may need tracking in the entity page for openg2p-fastapi-common.
- The guide references `CM and the Composite follow [the Base Domain] pattern` but does not confirm that PM or AWE do — synthesis of the Partner Management and AWE entity pages should verify Base Domain adoption.
- The nuance checklist at the end is a machine-readable contract; it may be worth extracting as a standalone reference or linking from playbook pages for new service development.
