---
title: Creating a New Platform Service
type: source
slug: source-gitbook-platform-platform-services-creating-a-new-service
sources:
  - gitbook/platform/platform-services/creating-a-new-service.md
related: []
tags:
  - platform
  - services
  - build-guide
  - conventions
  - fastapi
  - helm
  - keycloak
  - partner-management
  - awe
  - audit-manager
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: d1a6e6e83019a801a5eeabca47916d5410d8bdbb0d492fac96a2de18838a0d2b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/creating-a-new-service
---
## Origin

GitBook page at `gitbook/platform/platform-services/creating-a-new-service.md` — a prescriptive build guide for creating new OpenG2P platform/backend services following the same conventions as Consent Manager, Partner Management, AWE, G2P Bridge, and Audit Manager.

## Summary

This page is both a build guide and a prompt intended to be handed to a developer or AI agent creating a new OpenG2P backend service. It prescribes 18 requirements covering naming conventions, the `openg2p-fastapi-common` framework, API-audience separation (staff/partner/beneficiary/agent), Keycloak client provisioning, partner key caching from Partner Management, AWE integration, Audit Manager forwarding, artifact signing, UI construction, Helm chart structure, CI/versioning via the central reusable pipeline, Rancher catalog registration, scalability patterns, in-cluster sanity tests, uninstall scripts, GitBook documentation, and hostname/VirtualService conventions. Each section cites a reference implementation (primarily Consent Manager) rather than re-deriving patterns. A final nuance checklist consolidates the most commonly violated requirements.

## Key claims

- The short **service slug** is the canonical anchor from which all other identifiers are derived: repo name, Python package name (`openg2p_<slug_underscored>`, Hatchling, src layout), config env prefix (`<SLUG_UPPER>_`), Docker image names (`openg2p/openg2p-<slug>`), Helm chart name (`openg2p-<slug>`), Postgres DB name (`<slug_underscored>_db`), and Keycloak client names (`<slug>` / `<slug>-ui`).
- All services are built on **`openg2p-fastapi-common`**: `Settings(BaseSettings)`, `Initializer(BaseInitializer)`, `BaseController` (self-mounting router with versioned prefix `/<domain>/v1/...`), `BaseService` (singletons via `get_component()`), async Postgres engine, and `/ping` via `PingInitializer`.
- Migrations use `model.create_migrate()` (create-if-not-exists) and must be supplemented with idempotent `ALTER TABLE … ADD COLUMN IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS` for schema changes; migrations must be safe to run concurrently from multiple replicas (run at container startup: `migrate && gunicorn …`).
- The container image must run as **non-root uid/gid 1001** (`adduser -u 1001`, `chown -R 1001:1001 /app`, bind port >1024); the Helm chart must enable a restricted pod `securityContext` (`runAsNonRoot`, drop `ALL` caps, `allowPrivilegeEscalation: false`, `seccompProfile: RuntimeDefault`).
- Services expose up to **four API audiences** (staff/Keycloak-staff-realm, beneficiary/Keycloak-beneficiary-realm, agent/Keycloak-agent-realm, partner/no-Keycloak). One codebase/image; a config field `<PREFIX>_API_AUDIENCE` gates which audience's controllers are mounted. Each audience is its own Deployment + Service + VirtualService inside one chart.
- The **partner API has no Keycloak**; its trust is the partner-signed payload verified against keys fetched from Partner Management, plus a replay guard (e.g. `jti`); the caller→service hop is secured via Istio mTLS/NetworkPolicy.
- **Partner keys must be fetched from PM** (`GET {partner_mgmt_api_url}/keys/{partner_id}`); 404 is fail-closed. The fetch must follow a full caching discipline: soft TTL (respect `Cache-Control: max-age`), hard TTL (serve last-known-good during PM outage then fail closed), negative cache, unknown-kid refresh (rate-limited), single-flight. An algorithm-confusion guard is required.
- Keycloak clients/roles are provisioned via the chart's **`keycloak-init`** dependency. A confidential service client `<slug>` defines client roles; a public client `<slug>-ui` handles browser login. Cross-service role grants target the other service's client (not the caller's), which creates install-ordering dependencies.
- AWE integration must be **opt-in** (`<PREFIX>_AWE_ENABLED`, default false). The service creates the artifact in `pending` state and POSTs to AWE; AWE's callback webhook is HMAC-signed (`X-Approval-Signature: sha256=` HMAC over raw bytes). Approvers act in the service's own UI via proxied AWE task/decision endpoints forwarding the approver's JWT. The AWE approval policy for the service's `policy_key` is **not auto-provisioned** — an operator creates it out of band.
- **Audit Manager** integration is additive: keep an in-house append-only audit trail as the authoritative hot-path record and forward CloudEvents over HTTP to Audit Manager for centralised long-term retention.
- Artifact signing uses an asymmetric **PKCS#12 (.p12)** key with the public key published at `/.well-known/jwks.json`. A demo key must be loudly flagged (distinctive `kid`, boot warning) and replaceable.
- The UI is built with **React 18 + Vite + TypeScript + @tanstack/react-query + react-router + keycloak-js**, served behind `nginx-unprivileged`. Runtime config is read from `/config.json` at boot (injected via ConfigMap subPath). The UI is served on the staff hostname behind a single combined VirtualService (`/<domain>/` → staff API, `/` → UI) to avoid CORS; the staff API must suppress its standalone VirtualService when the UI owns the host.
- There is **one Helm chart per service** with multiple Deployments. Dependencies: `common`, `postgres-init`, `keycloak-init`. A base values block plus an `extraApis` merge list avoids duplication across audiences. HPA is CPU-only (not memory); scheduled work runs as a **CronJob**, not an in-process timer.
- Docker images and the Helm chart are versioned and published by the **central reusable CI pipeline**; the new repo contributes only a ~40-line caller stub. Chart version placeholder is `0.0.0-develop`; CI injects the real version. Changelog is auto-generated from `G2P-#### <subject>` commit messages.
- An **in-cluster sanity Job** (pytest, `post-install,post-upgrade` hook) runs smoke+contract tests always and opt-in e2e. All test data is prefixed `TEST_`. `failOnError: true` by default gates the install/upgrade.
- A **full clean uninstall script** (`deployment/scripts/uninstall-<slug>.sh`) must drop the Postgres DB/role, sweep leftover Jobs/Secrets/PVCs/ConfigMaps, and support `--dry-run`/`--yes`.
- All documentation belongs in **GitBook**, not local READMEs. Every service must have a `versions.md` page kept current as the operator compatibility record.

## Terminology introduced

- **service slug** — short hyphenated identifier from which all naming is derived (repo, package, env prefix, Helm chart, Keycloak clients, Postgres DB)
- **API audience** — one of `staff`, `beneficiary`, `agent`, `partner`; controls which controllers are mounted via `<PREFIX>_API_AUDIENCE`
- **`keycloak-init` dependency** — Helm sub-chart that provisions Keycloak clients, roles, users, and role-mappings in the shared commons Keycloak
- **confidential service client** — Keycloak client `<slug>` with `serviceAccountsEnabled`; defines admin/approver client roles
- **public browser client** — Keycloak client `<slug>-ui` (`publicClient`, `standardFlow`) for UI login
- **fail-closed** — on a 404 from PM key fetch, reject the request rather than falling back
- **soft TTL / hard TTL / negative cache / unknown-kid refresh / single-flight** — five disciplines of the partner key caching contract
- **algorithm-confusion guard** — assert that the declared JWT alg matches the PM key's alg before verifying
- **opt-in AWE** — `<PREFIX>_AWE_ENABLED` flag; service works fully without AWE (gated action proceeds immediately when disabled)
- **AWE approval policy** — the operator-created workflow policy (stages/approvers) keyed by `policy_key`; distinct from the service's own domain policy
- **demo key** — a bundled PKCS#12 signing key for turnkey testing, flagged with a distinctive `kid` and boot warning; must be replaced for production
- **combined VirtualService** — single Istio VirtualService routing `/<domain>/` to the staff API and `/` to the UI on the same hostname, avoiding CORS
- **central reusable CI pipeline** — shared GitHub Actions workflow that versions and publishes all service images and charts; new repos contribute only a caller stub
- **`TEST_` tagging** — prefix convention for all sanity-test-created data entities

## Cross-references

- Consent Manager (`consent-manager` repo) — most complete worked example of all patterns
- Partner Management — canonical store of partner identity and signing keys; all services fetch keys from PM, never store locally
- Approval Workflow Engine (AWE) — shared human-approval service; integrated opt-in
- Audit Manager — centralised CloudEvents-based compliance log; integrated as an additive forwarder
- IAM / Keycloak — identity platform; staff/beneficiary/agent audiences authenticate via Keycloak bearer tokens
- `openg2p-fastapi-common` — framework all services build on
- `keycloak-init` — shared Helm sub-chart for Keycloak provisioning
- `postgres-init` — shared Helm sub-chart for DB provisioning
- `common` — Helm template helper sub-chart
- Central Helm/CI pipeline — shared versioning and publishing infrastructure
- Rancher catalog — operator-facing app store populated from annotated charts
- GitBook (`SUMMARY.md`) — documentation home; all service docs must be added under Platform Services

## Notes for synthesis

- This page is normative across all platform services; it should be treated as a cross-cutting constraint for every entity page covering a platform service (Consent Manager, Partner Management, AWE, G2P Bridge, Audit Manager, and any future service).
- The partner-API-has-no-Keycloak rule and the fail-closed PM key caching discipline are the most commonly violated; entity pages for partner-facing services should call these out explicitly.
- The install-ordering dependency created by cross-service `clientRoleMappings` is a known operational nuance with no automated resolution; entity pages should document the escape hatch when relevant.
- The guide explicitly states the AWE approval policy is not auto-provisioned — this gap between what Helm installs and what an operator must do manually is worth surfacing in a concept or playbook page on AWE onboarding.
- The `0.0.0-develop` placeholder convention and the central CI pipeline are referenced but not detailed here; the authoritative detail lives in the linked versioning pages.
