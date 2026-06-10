---
title: National Social Registry (NSR)
type: entity
slug: entity-national-social-registry
commit_sha: 2df31fb768261bca67158dd94fd83c23155495f4
sources:
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/db-seed/job.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/templates/_validate.tpl
related:
  - entity-farmer-registry
tags:
  - registry
  - social-protection
  - national
  - helm
  - kubernetes
  - python
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/templates/_validate.tpl
---
## Purpose

The National Social Registry (NSR) is a concrete instantiation of the OpenG2P Registry Platform tuned for a government's national-level registry of poor and vulnerable individuals and households. It serves as the foundational data store for targeting, enrolment, and delivery of social protection programmes. The repository is explicitly labelled a "prototype," positioning it as the reference configuration for how the OpenG2P Registry Platform should be deployed at national scale rather than a final production product. NSR extends the base platform with NSR-specific SQLAlchemy models, Pydantic schemas, domain services, an ID generator configuration, and seeding scripts, while packaging the full stack into a self-sufficient Helm chart.

## Public surface

NSR exposes four HTTP API processes — staffPortalApi (internal staff operations), partnerApi (external programme partners), benePortalApi (beneficiary self-service), and staffPortalUi (browser frontend) — each behind its own Istio Gateway and VirtualService. No OpenAPI spec is present in this repository's structural files; the endpoint surface is defined by the underlying OpenG2P Registry Platform that `nsr-extension` extends. Per-component enable toggles (exposed via Rancher `questions.yaml`) allow any API process to be omitted in a deployment.

Notable asymmetry: celeryBeatProducer and celeryWorker run as separate Kubernetes Deployments from the **same Docker image** (`openg2p-nsr-celery`), with mode selected at runtime by environment variables. This single-image / dual-mode pattern minimises image build surface at the cost of coupling the beat and worker release cycle.

## Data model

NSR owns two primary entity types — **individual** and **household** — each assigned a deterministic registry ID by the ID Generator. The explicit ID lengths (individual: 12 digits, household: 10 digits) are NSR's most visible domain configuration; the asymmetric lengths reflect the national registry's numbering convention for distinguishing the two entity types at a glance.

The `nsr-extension` Python package adds NSR-specific sub-tables on top of the base registry schema (models, schemas, and meta-data SQL are housed there, not in this chart layer). The dbSeed Job optionally loads 100 households + 500 individuals of sample data, 500 profile images into MinIO, and Jinja document templates into a MinIO bucket. Document templates are stored in object storage rather than PostgreSQL, making template updates a MinIO operation rather than a database migration.

Full column-level schema: see `nsr-extension/` (not ingested as structural files in this pass) and the base registry platform's migration files.

## Rationale

NSR owns its Helm chart templates directly rather than delegating to the `openg2p-registry` base chart — the README documents this explicitly as an intentional change. The trade-off is that upstream base-chart improvements must be manually ported, but NSR gains the ability to evolve its deployment shape without being gated on changes to the shared base chart. This is appropriate for a product expected to diverge from the generic registry over time.

The 18-character hard cap on Helm release names is enforced by `_validate.tpl` rather than discovered at mid-install. The root cause is that postgres-init Jobs embed the release name twice in `metadata.name`, causing the Kubernetes-injected `batch.kubernetes.io/job-name` label to overflow the 63-character ceiling with release names longer than 18 characters. The guard converts a cryptic mid-install API error into an upfront actionable message.

The db-seed Job uses a two-stage init-container sequence — wait for PostgreSQL readiness, then poll each API's `/ping` endpoint — because the APIs create database tables via ORM on startup. Seeding SQL before the APIs have finished initialising would find an empty schema and fail.

## State and lifecycle

NSR's per-registrant lifecycle (individual/household enrolment states, programme membership) lives in the base registry platform. NSR-specific lifecycle visible in this repository:

- **dbSeed Job**: `post-install,post-upgrade` Helm hook with `before-hook-creation` delete policy. Re-runs idempotently on every `helm upgrade`. The three load flags (`loadSampleData`, `loadImages`, `loadTemplates`) are independent booleans with a soft dependency chain (images require sample data; templates require a reachable MinIO host) that the chart does not enforce — misconfiguration silently produces an incomplete seed without failing the Job.
- **ID Generator**: stateless service called during record creation; no lifecycle state of its own, but individual and household IDs are immutable once assigned.

## Dependencies

**Internal OpenG2P:**
- OpenG2P Registry Platform (`openg2p-registry-gen2-core`) — base models, REST APIs, Celery tasks, and migrations that `nsr-extension` extends
- OpenG2P ID Generator — subchart (`idgenerator` alias, v1.0.0) that assigns 12-digit individual and 10-digit household registry IDs
- OpenG2P Approval Workflow Engine (AWE) (`openg2p-awe` subchart, v0.0.0-develop) — multi-stage record-management/change-request approval workflow, installed as part of the Registry platform
- OpenG2P Audit Manager — a separate service (not the `openg2p-awe` chart); the Staff Portal API emits audit events to it via `global.auditManagerUrl` (e.g. `http://commons-services-auditmanager:80`), gated by `global.auditEnabled`

**External:**
- PostgreSQL — primary relational store
- Redis (v19.6.4 subchart) — Celery task broker
- Keycloak (keycloak-init v1.1.1 subchart) — OIDC authentication for all API surfaces
- MinIO — object storage for profile images and Jinja document templates; the Staff Portal API generates pre-signed S3 URLs that browsers follow directly, so the MinIO API endpoint must be externally reachable (not the console endpoint)

## Cross-layer flows

- Partner data ingest via partnerApi — no flow page exists yet
- Staff portal record management and change-request approval workflow — no flow page exists yet
- Beneficiary self-service data access via benePortalApi — no flow page exists yet

## Deployment shape

NSR runs as five long-running Deployments (staffPortalApi, partnerApi, benePortalApi, staffPortalUi, celeryBeatProducer, celeryWorker) plus one post-install/upgrade Job (dbSeed), all in a single Kubernetes namespace behind an Istio service mesh. Each API Deployment has an accompanying Gateway and VirtualService; Celery processes have neither (no external HTTP surface).

A cross-repo image dependency exists: the staffPortalUi image (`openg2p/openg2p-registry-staff-portal-ui`) is built by the `registry-platform` repository, not this one. NSR's own CI builds the remaining five images (staffPortalApi, partnerApi, celeryBeatProducer/Worker, dbSeed).

The chart is Rancher catalog-certified (≥ Kubernetes 1.23) with a `questions.yaml` for guided UI installs. The Rancher form covers hostnames, per-component toggles, image overrides, db-seed flags, and audit manager settings; full values are in `values.yaml`.

Release names are hard-capped at 18 characters; see `_validate.tpl` for the constraint derivation.

## Where to read deeper

- `raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml` — subchart dependency versions, conditionals, and Rancher annotations
- `raw/repos/national-social-registry/helm/openg2p-nsr/README.md` — installation procedure, image table, and ID type YAML snippet
- `raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml` — full operator-facing configuration surface (Rancher UI questions)
- `raw/repos/national-social-registry/helm/openg2p-nsr/templates/db-seed/job.yaml` — db-seed init-container sequencing logic, MinIO env vars, and sample-data flag wiring
- `raw/repos/national-social-registry/helm/openg2p-nsr/templates/_validate.tpl` — release-name length constraint with arithmetic derivation in comments
- `nsr-extension/` (not ingested) — NSR-specific SQLAlchemy models, Pydantic schemas, domain services, and meta-data SQL
