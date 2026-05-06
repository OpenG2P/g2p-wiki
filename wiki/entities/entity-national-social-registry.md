---
title: National Social Registry (NSR)
type: entity
slug: entity-national-social-registry
commit_sha: 5de12bb1438dadcf22bd383101cb0c53c40e19e3
sources:
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
related:
  - entity-openg2p-registry-gen2-apis
  - entity-farmer-registry
tags:
  - registry
  - social-protection
  - nsr
  - helm
  - python
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/values.yaml
---
## Purpose

The National Social Registry (NSR) is a country-level social registry product built as a thin customisation layer on top of the OpenG2P Registry Gen 2 platform. Its purpose is to maintain a national population of poor and vulnerable **individuals** and **households** that can be targeted, enrolled in, and served by social-protection programmes. NSR does not re-implement registry mechanics — it supplies NSR-branded Docker images, domain-specific ID-type configuration (individual, household), metadata seeding, and a Helm wrapper chart. The generic registry engine underneath handles data models, APIs, change-request workflows, and asynchronous processing. NSR is described in the README as a "prototype" of this pattern, signalling that it is the canonical worked example of how to instantiate the Registry Platform for a specific national context.

## Public surface

NSR's runtime API surface is entirely inherited from the OpenG2P Registry Gen 2 base. The five service images NSR builds are drop-in replacements for the base chart's equivalents:

- **Staff Portal API** — back-end for the staff-facing management UI
- **Partner API** — back-end for external partner integrations (data sharing, ingest)
- **Staff Portal UI** — front-end served to registry operators
- **Celery Worker / Celery Beat** — async task processing; a single `openg2p-nsr-celery` image runs either role, with the mode selected by environment variables in the base chart's deployment spec
- **DB Seed** — one-shot Kubernetes Job that loads register definitions, attribute lookups, and (optionally) sample data on first install

No OpenAPI spec was provided in the ingested structural files. For the full API surface, see the base registry platform entity and the spec files in the base chart's source tree.

## Data model

NSR introduces two register mnemonics: **Individual** and **Household**. These are the primary domain objects — a household is a unit that groups individuals, and both can be enrolled in social-protection programmes.

The ID generator is configured to issue:
- `individual` IDs — 12-digit foundational identifiers for persons
- `household` IDs — 10-digit identifiers for household units

A third id-type entry (`farmer`) is inherited from the base chart's default `idTypes` map due to a Helm subchart value-merge limitation: Helm 3 treats map values additively and cannot delete a parent key from a subchart's values via `null` assignment. The `farmer` type is harmless at runtime because NSR never invokes the id-generator with `farmer` as the type argument.

The `nsr-extension/` Python package contains the SQLAlchemy models, Pydantic schemas, domain services, and metadata/sample SQL — but these files were not included in the ingested structural snapshot. For the authoritative data model, see the migration files and model definitions in `nsr-extension/src/`.

Sample data bundled for dev/test installs: 5 demo households, 15 demo individuals, plus supporting-table demo rows. This is toggled via `dbSeed.loadSampleData` in the Helm values.

## Rationale

NSR is structured as a **separate repository with a thin wrapper Helm chart** rather than any of the alternatives the README explicitly rules out:

- *Single chart + `values-nsr.yaml`* — rejected because it offers no per-variant chart versioning.
- *Variant `if` branches inside base chart templates* — rejected as an anti-pattern that couples all variants to the base chart's release cycle at the template level.
- *Wrapper charts inside the base repo* — rejected because it ties NSR's release cadence to the base repo's branching.
- *Mono-repo with per-chart tags* — rejected because it breaks the branch-name-equals-version convention the project uses.

The chosen pattern — a separate repo that depends on the published base chart and overrides only images and id-type config — keeps NSR independently versioned and easily forked for new national contexts. The Rancher `partner` certification in the chart annotations indicates this pattern is intended for production delivery via Rancher's app catalog.

The `farmer` id-type inheritance issue is a known, accepted limitation of Helm's subchart map-merge semantics. The recommended remediation (if it becomes a UI problem) is a sentinel key or `resetIdTypes` flag upstream in the base chart, or a post-render hook — neither is implemented at this commit.

## State and lifecycle

NSR itself does not define a lifecycle state machine distinct from the base platform. The domain lifecycle — targeting → enrolment → benefit delivery — is managed through the base registry's change-request and programme-management mechanics. NSR's data model (Individual, Household) passes through whatever states the base platform supports for registrant records.

## Dependencies

**Internal (OpenG2P):**
- OpenG2P Registry Gen 2 (`openg2p-registry`) — the base Helm chart and runtime engine. NSR tracks the `0.0.0-develop` pre-release; both sides drop the `-develop` suffix together on release.

**External (infrastructure, provided by the base chart):**
- PostgreSQL — primary data store
- Keycloak — OIDC identity provider for all components
- RabbitMQ — message broker for Celery async tasks (referenced in base chart; not explicitly shown in NSR wrapper files)
- OpenSearch — log destination, reached via a Fluent Output resource configured by the `commons-base` chart

## Cross-layer flows

No flow pages exist yet for NSR-specific flows. NSR participates in:
- Social protection targeting and enrolment flows (driven by the base registry platform)
- Partner data ingest flows (via the Partner API image)
- Async processing flows (Celery worker/beat)

## Deployment shape

NSR runs as five Kubernetes services (staff portal API, partner API, staff portal UI, celery worker, celery beat) plus one Job (db-seed). All templates, services, ingresses, and infrastructure configuration come from the base `openg2p-registry` chart; the NSR wrapper supplies only image references and id-type overrides.

Hostname convention (auto-computed from base chart):
- Staff Portal UI: `{registryHostname}`
- Staff Portal API: `staff-{registryHostname}`
- Partner API: `partner-{registryHostname}`
- ID Generator: `idgenerator-{release-name}.{namespace}.openg2p.org`

The chart ships a `questions.yaml` for Rancher UI installs, exposing: hostname, PostgreSQL host, Keycloak URL, component enable/disable toggles, per-image tag overrides, logging output name, and db-seed toggles. Advanced configuration requires editing `values.yaml` directly or using "Edit YAML" in the Rancher UI.

Rancher annotations mark this as a `partner`-certified catalog chart requiring Kubernetes ≥ 1.23.

## Where to read deeper

- `raw/repos/national-social-registry/README.md` — repo layout and pointer to full docs
- `raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml` — dependency declaration and versioning convention
- `raw/repos/national-social-registry/helm/openg2p-nsr/README.md` — override surface, versioning table, rejected alternatives, known Helm limitation
- `raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml` — authoritative list of NSR image overrides and id-type config
- `raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml` — Rancher UI form schema; reveals which config knobs operators are expected to touch
- `nsr-extension/src/` (not ingested) — SQLAlchemy models, Pydantic schemas, domain services, metadata SQL — the primary source for data model detail
