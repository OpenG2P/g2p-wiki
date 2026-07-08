---
title: Creating a New Platform Service — Build Guide
type: source
slug: source-gitbook-platform-platform-services-creating-a-new-service
sources:
  - gitbook/platform/platform-services/creating-a-new-service.md
related:
  - entity-awe
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-partner-management
  - entity-postgres-init
tags:
  - platform
  - services
  - build-guide
  - conventions
  - helm
  - keycloak
  - fastapi
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: ac2ff2a3a76df9a6e361dd5b894ce036cbe5b1407a9b1ed7996fa0d01df6b220
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/creating-a-new-service
---
## Origin

GitBook page at `gitbook/platform/platform-services/creating-a-new-service.md` — a prescriptive build guide and AI prompt for creating new OpenG2P platform/backend services following the same conventions as Consent Manager, Partner Management, AWE, and G2P Bridge.

## Summary

This source is a comprehensive, requirements-style build guide for any new OpenG2P backend service. It codifies the naming conventions, framework choices, IAM integration patterns, partner key handling, AWE integration, Helm chart structure, CI workflows, scalability guidance, sanity testing, and documentation expectations that all platform services must follow. The reference exemplars are Consent Manager (most complete), Partner Management, AWE, G2P Bridge, and Audit Manager. The guide explicitly captures nuances that are easy to get wrong, collected from operational experience across those services.

## Key claims

- All services must derive names consistently from a short hyphenated slug: Git repo, Python package (`openg2p_<slug_underscored>`), Docker images (`openg2p/openg2p-<slug>`), Helm chart (`openg2p-<slug>`), Postgres DB (`<slug_underscored>_db`), Keycloak clients (`<slug>` and `<slug>-ui`), and REST route prefix (`/<domain>/v1/...`).
- The API framework is **openg2p-fastapi-common** with `Settings(BaseSettings)`, `Initializer(BaseInitializer)`, and `BaseController`/`BaseService`/ORM base patterns; apps must be stateless.
- Every service exposes up to four API audiences (staff, beneficiary, agent, partner) from ONE codebase/image, with audience selected at runtime via `<PREFIX>_API_AUDIENCE`; the partner audience uses no Keycloak — trust is a partner-signed payload verified against PM keys.
- Keycloak provisioning is done via the chart's `keycloak-init` dependency; cross-service role grants must target the correct client name or silently 403; token issuer alignment between internal and external Keycloak URLs is a known failure mode.
- Partner keys are fetched from Partner Management (`GET {partner_mgmt_api_url}/keys/{partner_id}`) with full caching discipline: soft TTL, hard TTL (serve stale during PM outage then fail-closed), negative cache, unknown-kid refresh (rate-limited), and single-flight; 404 must be fail-closed.
- AWE integration is opt-in (`<PREFIX>_AWE_ENABLED`, default false); the gated action creates an artifact in `pending` state and POSTs to AWE; AWE approval policies are NOT auto-provisioned and must be created out-of-band by an operator.
- Audit Manager integration is an add-on forwarder (CloudEvents over HTTP, Kafka-buffered) on top of an in-house append-only audit trail; not a replacement.
- Signing uses asymmetric PKCS#12 (.p12) keys with a `/.well-known/jwks.json` endpoint; demo keys must be loudly flagged and replaceable.
- UI is React 18 + Vite + TypeScript + @tanstack/react-query + react-router + keycloak-js; branding uses OpenG2P palette (yellow `#F5BB1A`, black `#061327`, orange `#F07B1A`) and Roboto/Roboto Slab fonts; runtime config via `/config.json` ConfigMap overlay, served via nginx-unprivileged.
- One Helm chart per service, with one Deployment + Service + VirtualService per API audience; UI combined with staff API on one VirtualService (same-origin, no CORS).
- Chart versions use `0.0.0-develop.<N>` on develop branch (run-number appended at publish time); `Chart.yaml` holds a static placeholder `0.0.0-develop`.
- CI has two path-filtered workflows: `docker-build.yml` (matrix of images) and `helm-publish.yml` (packages to central `openg2p/openg2p-helm` gh-pages).
- HPA is CPU-only (never memory); scheduled work runs as a CronJob, not in-process; migrations must be idempotent (`IF NOT EXISTS`) and safe under concurrent replicas.
- In-cluster sanity Job (post-install/post-upgrade hook): smoke tests always run, e2e is opt-in (`runE2e`); all test data prefixed `TEST_`; `failOnError: true` gates the deploy.
- A full clean uninstall script (`deployment/scripts/uninstall-<slug>.sh`) is required, supporting `--dry-run` and `--yes`.
- All documentation goes in GitBook (no content in local READMEs); service added under Platform Services in `SUMMARY.md` with a `versions.md` page kept current.

## Terminology introduced

- **service slug** — the short, hyphenated identifier from which all naming is derived (repo, package, Helm chart, Keycloak clients, DB name, hostnames).
- **API audience** — one of `staff`, `beneficiary`, `agent`, `partner`; controls which controllers are mounted; runtime-selectable from one image.
- **partner API** — the machine-to-machine audience; trust based on partner-signed payload and PM keys; no Keycloak realm.
- **soft TTL / hard TTL / negative cache / unknown-kid refresh / single-flight** — the five elements of the partner key caching discipline.
- **AWE approval policy** — the workflow definition (stages/approvers) that must be created out-of-band by an operator via `POST /v1/awe/policies`; distinct from a service's own domain policy.
- **keycloak-init** — Helm chart dependency that provisions Keycloak clients, roles, and role mappings.
- **postgres-init** — Helm chart dependency that provisions the Postgres DB, user, and password Secret.
- **`questions.yaml`** — Helm chart file surfacing configurable parameters in the Rancher form UI.
- **`app-readme.md`** — catalog card description for Rancher.
- **`TEST_` prefix** — tagging convention for all data created by sanity/e2e jobs, enabling identification and purge.
- **demo key** — a bundled `.p12` signing key for turnkey testing; must be replaced for production and loudly flagged at boot.

## Cross-references

- Consent Manager — most complete worked example of every pattern; reference for API-audience split, partner key caching, AWE integration.
- Partner Management — canonical source for partner keys and the integration pattern described in §5.
- Approval Workflow Engine (AWE) — shared approval service integrated per §6.
- Audit Manager — centralized compliance forwarder target per §7.
- IAM / Keycloak — governs staff/beneficiary/agent auth; `keycloak-init` chart dependency.
- openg2p-fastapi-common — the framework all services build on.
- G2P Bridge — reference exemplar for partner-api + bene-portal-api multi-audience deployment.
- Helm charts / versioning conventions — chart publishing and version scheme.
- Branding repo — OpenG2P design tokens and brand assets.
- Staff Portal Application Registration — Keycloak client provisioning reference.

## Notes for synthesis

- This page is normative: it defines the *should* for any new service, making it highly valuable for an entity synthesis pass on any service to check conformance.
- The nuance checklist at the end (19 items) is a machine-readable conformance gate — worth surfacing in any entity page covering a platform service.
- The guide explicitly notes that the AWE approval policy is NOT auto-provisioned; this is a known operator-surprise worth flagging in any AWE or service entity page.
- Install-ordering dependency for cross-service Keycloak role grants is called out as a real operational constraint; entity pages for services with cross-service grants should document this.
- The distinction between internal and external Keycloak URLs (issuer alignment) is a recurring failure mode worth noting in IAM concept/entity pages.
- The `0.0.0-develop.<N>` chart versioning with a static placeholder overridden at publish time is non-obvious and should be noted in any entity page covering CI/CD for platform services.
