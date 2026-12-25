---
title: Mock Identity System (MOSIP) — Helm Packaging
type: entity
slug: entity-mock-id-system
commit_sha: e85ab9c07ee91998d4e2a1793076ccf4bdf85a08
sources:
  - raw/repos/mock-id-system/README.md
  - raw/repos/mock-id-system/helm/mock-identity-system/Chart.yaml
  - raw/repos/mock-id-system/helm/mock-identity-system/values.yaml
  - raw/repos/mock-id-system/helm/mock-identity-system/questions.yaml
  - >-
    raw/repos/mock-id-system/helm/mock-identity-system/templates/identitySeed/job.yaml
  - >-
    raw/repos/mock-id-system/helm/mock-identity-system/templates/postgresInit/job.yaml
  - raw/repos/mock-id-system/helm/mock-identity-system/templates/deployment.yaml
related: []
tags:
  - mosip
  - esignet
  - helm
  - identity
  - mock
  - testing
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/mock-id-system/blob/e85ab9c07ee91998d4e2a1793076ccf4bdf85a08/README.md
  - >-
    https://github.com/OpenG2P/mock-id-system/blob/e85ab9c07ee91998d4e2a1793076ccf4bdf85a08/helm/mock-identity-system/Chart.yaml
  - >-
    https://github.com/OpenG2P/mock-id-system/blob/e85ab9c07ee91998d4e2a1793076ccf4bdf85a08/helm/mock-identity-system/values.yaml
  - >-
    https://github.com/OpenG2P/mock-id-system/blob/e85ab9c07ee91998d4e2a1793076ccf4bdf85a08/helm/mock-identity-system/questions.yaml
  - >-
    https://github.com/OpenG2P/mock-id-system/blob/e85ab9c07ee91998d4e2a1793076ccf4bdf85a08/helm/mock-identity-system/templates/identitySeed/job.yaml
  - >-
    https://github.com/OpenG2P/mock-id-system/blob/e85ab9c07ee91998d4e2a1793076ccf4bdf85a08/helm/mock-identity-system/templates/postgresInit/job.yaml
  - >-
    https://github.com/OpenG2P/mock-id-system/blob/e85ab9c07ee91998d4e2a1793076ccf4bdf85a08/helm/mock-identity-system/templates/deployment.yaml
input_hash: 2fb6144e5677cd62b5e9fe6365114c82c736693e257fca940e2c779c0df18754
---
## Purpose

This repository is a **Helm chart packager** — it builds no container images. It packages MOSIP's upstream `mock-identity-system` application for OpenG2P sandbox and test deployments. The Mock Identity System is a lightweight stand-in for MOSIP's production identity service: it stores synthetic identities and answers eSignet authentication requests against them. Within OpenG2P the critical role is bridging the gap between registry records and authentication — a beneficiary in a registry (with a `foundational_id`) can only be authenticated through eSignet if that same person also exists in this mock system. Without a seeded, coherent identity store, every eSignet authentication attempt fails.

## Public surface

The chart deploys the upstream `mosipid/mock-identity-system` Spring Boot service, which is not authored in this repository. The service exposes a Spring REST API at base path `/v1/mock-identity-system/` on port 8082. Only the actuator health probe (`/v1/mock-identity-system/actuator/health`) is referenced in this chart; the full API specification belongs to the upstream MOSIP project. The chart routes traffic through an Istio VirtualService on the standard HTTP/HTTPS ports.

Notably: the `identitySeed` job calls `GET` and `POST` endpoints on the mock identity system API to check for and register individual identities — this is the only intra-cluster client of the API that the chart itself documents.

## Data model

This chart owns no application schema it defines itself, but it orchestrates two data stores:

- **Mock identity system database** — initialized by the `postgresInit` Job using the upstream `mosipid/postgres-init` image. Holds synthetic identity records (name, date of birth, phone, biometrics, PIN) keyed by `individualId`. Role: answers eSignet authentication queries.
- **Master Data Service (MDS) PostgreSQL** — a read-only source, not owned by this chart. The `identitySeed` job reads `g2p_sample_individuals` (specifically `national_id` and `birth_date`) from MDS during seeding. This table is also the seed source for each registry's `foundational_id`, which is what creates the cross-system coherence.

The critical invariant: `individualId` in the mock identity store must be byte-for-byte identical to `foundational_id` in each registry. The chart enforces this by normalising whitespace (`regexp_replace(national_id, '\s', '', 'g')`) before writing, because eSignet matches `individualId` exactly.

## Rationale

**Chart-only, no image build.** The upstream MOSIP project owns and publishes the `mosipid/mock-identity-system` image on its own release cadence. OpenG2P's role is packaging and deploying it, not forking it. This boundary is explicit in the README: image tags in `values.yaml` are left exactly as MOSIP sets them.

**Identity seeding as a first-class concern.** The `identitySeed` job exists because the two data stores — the mock identity system and the registries — are populated independently and can easily diverge. Without seeding, the overlap is zero and no authentication succeeds. The job comments document this explicitly: "If the two sides hold different people … every authentication fails and nothing can be issued." The design seeds from MDS rather than from each registry individually because MDS is the single authoritative source both sides already draw from, making coherence a property of the architecture rather than a synchronization problem.

**Whitespace normalisation.** Older MDS data stores national IDs in grouped form ("4028 6914 8701"). eSignet's exact-match requirement means a grouped ID seeded here can only be authenticated if the user types the spaces — and the registry's `foundational_id` must carry the identical string. Normalising on ingest makes both sides match regardless of historical formatting choices in MDS.

**Idempotent seed.** The seed job GETs each identity before POSTing, so re-running on chart upgrade does not duplicate records.

## State and lifecycle

The chart orchestrates a three-phase startup sequence, controlled via Helm hook weight annotations:

1. **postgres-init Job** (weight 0) — creates the mock identity system's database schema using the upstream init image. Must complete before the main deployment starts.
2. **identity-seed Job** — two-container design:
   - `fetch-from-master-data` (initContainer): connects to MDS PostgreSQL, queries `g2p_sample_individuals`, writes one `<id>\t<JSON payload>` line per person to a shared emptyDir volume. Skips records missing `national_id` or `birth_date`.
   - `seed` (main container): waits for the mock identity API to become ready, then for each identity checks existence (GET) and registers if absent (POST). Runs after postgres-init by weight.
3. **Deployment** — the main Spring Boot service. Starts with startup/liveness/readiness probes against the actuator health endpoint. Single replica by default.

The seed job is marked `restartPolicy: Never` with a configurable `backoffLimit`. Istio sidecar injection is disabled on both Jobs to avoid mesh traffic complicating the boot-time network dependencies.

## Dependencies

**Internal (OpenG2P):**
- Master Data Service — provides `g2p_sample_individuals` as the identity seed source; must be reachable from the seed job at deploy time.
- OpenG2P common Helm chart (`common:2.30.0` from `openg2p-helm`) — provides standard label, image, affinity, and tplvalues helpers used throughout the chart templates.

**External (upstream, not forked):**
- `mosipid/mock-identity-system:0.9.3` — the application image; tag is pinned to the upstream MOSIP release, not versioned independently by OpenG2P.
- `mosipid/postgres-init` — schema initializer image from MOSIP.
- `bitnami/bitnami-shell:10` — used for volume permission init containers.
- PostgreSQL — the mock identity system's own database; external to the chart, connection details provided via `values.yaml`.
- eSignet — the downstream consumer; not a deploy-time dependency but the reason this system exists.

## Cross-layer flows

- eSignet → Mock Identity System authentication flow — no flow page exists yet.
- Registry seeding → Master Data Service → Mock Identity System coherence flow — no flow page exists yet.

## Deployment shape

Single Deployment (1 replica, RollingUpdate strategy) plus 2 Jobs (postgres-init, identity-seed). ClusterIP Service on port 80 → 8082. Optional Istio Gateway + VirtualService templates for mesh-based ingress. Optional Prometheus ServiceMonitor. Spring Config is supplied either via Git repo (URL + branch, stored in a Secret) or as a raw `application.properties` block in a ConfigMap — the operator chooses at install time via `questions.yaml`.

The chart is published to `openg2p-helm` (https://openg2p.github.io/openg2p-helm) via the central `openg2p-packaging@v1` CI pipeline. Versioning follows the OpenG2P Helm & Docker Versioning Strategy: `0.0.0-develop.NN` on the develop branch, semver on release lines.

## Where to read deeper

- [`raw/repos/mock-id-system/helm/mock-identity-system/templates/identitySeed/job.yaml`](https://github.com/OpenG2P/mock-id-system/blob/develop/helm/mock-identity-system/templates/identitySeed/job.yaml) — the most informative file in the repo; contains the design rationale for identity seeding in inline comments and the full SQL that constructs seed payloads from MDS.
- [`raw/repos/mock-id-system/helm/mock-identity-system/values.yaml`](https://github.com/OpenG2P/mock-id-system/blob/develop/helm/mock-identity-system/values.yaml) — full config surface including `identitySeed.*`, `postgresInit.*`, `springConfig.*`, and `istio.*` blocks.
- [`raw/repos/mock-id-system/helm/mock-identity-system/questions.yaml`](https://github.com/OpenG2P/mock-id-system/blob/develop/helm/mock-identity-system/questions.yaml) — the four top-level operator questions (hostname, Spring profile, Spring config source).
- [`raw/repos/mock-id-system/helm/mock-identity-system/Chart.yaml`](https://github.com/OpenG2P/mock-id-system/blob/develop/helm/mock-identity-system/Chart.yaml) — chart metadata and upstream image version pin.
