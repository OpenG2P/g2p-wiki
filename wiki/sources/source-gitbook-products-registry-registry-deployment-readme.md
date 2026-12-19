---
title: Registry Deployment README
type: source
slug: source-gitbook-products-registry-registry-deployment-readme
sources:
  - gitbook/products/registry/registry/deployment/README.md
related: []
tags:
  - registry
  - deployment
  - helm
  - kubernetes
  - jobs
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 87d8b5e07100f063a880bd6b17f15f8d1edd7d613b4aa4a04e12ebece89de969
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/deployment'
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment/README.md`, sourced from the OpenG2P Registry Platform documentation (github.com/OpenG2P/registry-platform).

## Summary

The Registry Platform deploys any registry — reference or domain-specific — from a single Helm chart (`openg2p-registry`), published to `openg2p.github.io/openg2p-helm`. Domain registries wrap this chart as a thin dependency overlay that pins the platform version in both `Chart.yaml` and their Dockerfiles, enforced by a lockstep CI check. Nine Docker images cover the API services, Celery workers, database seeding, two Next.js UIs, and a sanity-test runner; all are published to Docker Hub under `openg2p/`. Hostnames follow a convention where human-facing portals use a plain name and program-facing APIs append `-<api>-api` after the first DNS label. An install executes a sequenced set of Kubernetes Jobs — some at release time, some as Helm hooks — that provision databases, Keycloak clients, IAM tiles, seed data, eSignet registrations, and sanity tests; a release is only complete when every Job shows 1/1 completions.

## Key claims

- There is exactly one platform chart (`openg2p-registry`); domain registries declare it as a pinned dependency with the alias `registry` and supply a values overlay — no chart copy.
- The platform version is pinned in two places per domain registry: as `RP_VERSION` in Dockerfiles and as the `openg2p-registry` dependency version in `Chart.yaml`; `scripts/bump-rp-version.sh` moves both together and a CI check (`test/test_rp_pin_lockstep.py`) fails the build if they drift.
- Rancher's `questions.yaml` is not kept in git for domain registries; CI generates it at packaging time by prefixing all platform questions with `registry.` and appending the registry's own `questions.own.yaml`.
- There are nine distinct Docker images: `openg2p-registry-staff-api`, `openg2p-registry-partner-api`, `openg2p-registry-bene-api`, `openg2p-registry-celery`, `openg2p-registry-db-seed`, `openg2p-registry-staff-ui`, `openg2p-registry-agent-portal-api`, `openg2p-registry-agent-ui`, and `openg2p-registry-sanity-tests`.
- API hostnames are derived from the Registry Hostname: the first DNS label gains `-<api>-api`, so a single wildcard certificate covers all APIs.
- The staff portal server (not the browser) calls the staff API inside the cluster via `http://<release>-staff-portal-api`; the external `fr-staff-api.*` hostname is called by AWE, IAM, and eSignet callbacks only.
- Kubernetes Jobs run in three modes: at-once regular Jobs (databases, Keycloak), sequenced Helm hooks (db-seed at weight 10, sanity at weight 25, etc.), and a CronJob (hourly reporting-views refresh).
- The `db-seed` hook (weight 10) registers forms, metadata, data scopes, AWE approval policies and optionally loads sample data; it waits for the database, APIs, and AWE.
- The `activity-samples` Job (hook weight 20) **fails the release** if any activity record references a missing Master Data code — it is opt-in and absent from the Farmer Registry by default.
- A successful install requires both Helm status `deployed` AND every Job at 1/1 completions; `deployed` alone is insufficient.
- When upgrading past the hostname-convention change (old prefix-style names to suffix-style), AWE callback URLs, IAM API URLs, and eSignet redirect URIs are updated automatically, but external partner-API callers must be updated by hand; pending approvals should be drained before upgrading.

## Terminology introduced

- **openg2p-registry** — the single platform Helm chart that deploys any registry variant.
- **Domain registry chart** — a thin wrapper chart that declares `openg2p-registry` as a pinned dependency with values overlay; has its own version line separate from the platform version.
- **RP_VERSION** — the environment variable in domain registry Dockerfiles that pins the platform base-image tag; must stay in lockstep with the `openg2p-registry` dependency version in `Chart.yaml`.
- **Registry Hostname** — the human-facing staff-portal hostname (`global.registryHostname`); all API hostnames are derived from it.
- **Agent Portal Hostname** — a separate plain hostname for field agents (`global.agentPortalHostname`), set by Commons Services.
- **db-seed** — the Helm hook Job (weight 10) responsible for seeding forms, metadata, data scopes, AWE policies, and optional sample data.
- **chart-inherit-questions** — the CI workflow input that triggers `inherit-questions.sh` in `openg2p-packaging` to generate a domain registry's `questions.yaml`.
- **questions.own.yaml** — a domain registry's own Rancher questions file, appended unchanged by CI to the generated platform questions.
- **bump-rp-version.sh** — script that moves the platform version pin in both Dockerfiles and `Chart.yaml` atomically.

## Cross-references

- Registry Platform (`registry-platform` repository, `helm/openg2p-registry`)
- Domain registries: Farmer Registry, Crop Sown Registry, Agents Registry, Livestock Registry, National Social Registry, Disability Registry
- OpenG2P Helm repository (`openg2p.github.io/openg2p-helm`)
- Keycloak (IAM, Keycloak clients provisioned by `keycloak-init` Job)
- AWE (approval-workflow engine referenced by `db-seed` and the AWE callback hostname)
- eSignet (registrant authentication; `registrant-auth-bootstrap` hook)
- Inji Certify (agent VC registration; `agent-vc-register` hook)
- OpenAgriStack / Exchange Composite (external caller of partner API)
- `openg2p-fastapi-common` and `iam-service` (external library dependencies pulled by git ref into API images)
- Superset (dashboard import Job)
- openg2p-packaging (contains `inherit-questions.sh`)

## Notes for synthesis

- The table of Jobs references six registries (FR, CSR, AR, LSR, NSR, DR) with per-column enablement flags; NSR and DR are noted to pin an older platform version (`0.0.0-develop.625`) — this version lag is a potential contradiction to watch when entity pages for those registries are written.
- The hostname-convention upgrade section documents a one-time migration with manual steps outside the chart; this is an operational hazard worth capturing in a playbook or flow page.
- The page references Extension, Packaging, Country data & seeding, Testing, and UI Extendability sub-pages that are not included here; synthesis of entity pages for the Registry Platform should read those as well.
- The claim that the staff portal server calls the staff API inside the cluster (not via the external hostname) is architecturally significant for network policy and firewall rules but is easy to miss — worth carrying explicitly in the entity page.
