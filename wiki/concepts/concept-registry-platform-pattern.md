---
title: Registry Platform Pattern (Thin Overlay)
type: concept
slug: concept-registry-platform-pattern
sources:
  - raw/repos/agents-registry/README.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/app-readme.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/values.yaml
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/docs/seeding-vs-configuration-analysis.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/values.yaml
  - raw/repos/disability-registry/README.md
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
  - raw/repos/disability-registry/helm/openg2p-disability-registry/values.yaml
related:
  - comparison-registry-domain-extensions
  - concept-openg2p-modules
  - concept-openg2p-deployment
  - concept-openg2p-releases
  - concept-approval-workflow
  - entity-farmer-registry
  - entity-disability-registry
  - entity-agents-registry
  - entity-crop-sown-registry
tags:
  - registry
  - helm
  - thin-overlay
  - openg2p-registry
  - extension-module
  - lockstep
  - domain-extension
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/docs/seeding-vs-configuration-analysis.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/values.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/values.yaml
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

The **Registry Platform Pattern** is the architectural approach by which all domain-specific OpenG2P registries are built as thin configuration overlays on a shared `openg2p-registry` platform chart, contributing **zero Kubernetes templates** of their own. Each domain registry repo provides only: a Docker image (built `FROM` the platform base image with a domain-specific Python extension package injected), a Helm values file (overriding domain configuration and pinning the platform chart version), analytics templates (SQL queries, ConfigMaps for dashboards and maps), and optionally credential card SVG templates. All service definitions, IAM wiring, ingestion gateway, db-seed machinery, sanity test harness, and API controllers are owned by the platform.

## Where it appears

The pattern is instantiated by four entities in the current ingested set:

- **Farmer Registry** ([[entity-farmer-registry]]) — The reference implementation. Uses the `REGISTRY_EXTENSION_MODULE` env-var injection mechanism (Option C) to load farmer-specific models at startup. Has the most complete analytics layer (4 materialized views, Superset dashboards, 3-level geo maps). The only overlay with an explicit analysis document on the seeding vs. configuration naming problem.

- **Disability Registry** ([[entity-disability-registry]]) — SPDCI-compliant overlay. Has the most complex analytics layer (2 hand-written materialized views + generated per-entity views, a CronJob that resolves materialized view dependency order from `pg_depend` rather than a hand-maintained list). Extends the platform with 3 custom DCI partner endpoints that the base platform cannot serve (live certificate-expiry evaluation requires current-date logic Jinja templates don't receive).

- **Agents Registry** ([[entity-agents-registry]]) — The thinnest overlay: no analytics jobs, no maps, no extra templates beyond the VC card SVG. Explicitly disables consent enforcement (agents are institutional records, not user-consented data). The Agent Portal API (VC issuance) is off by default.

- **Crop Sown Registry** ([[entity-crop-sown-registry]]) — An activity registry (registrants are Clusters — farmer groups — not individuals). Demonstrates the platform backing an append-only event model rather than a person/household record model.

**What the platform provides at zero cost to the overlay:**

- Staff API (~50 RPC-shaped endpoints, `iam_core` permission decorators)
- Partner API (DCI-compliant ingest, signature verification, consent check)
- Registry Connector (ODK Central, webhooks, event bus bridging)
- Beneficiary Portal API and Agent Portal API (both off by default)
- IAM registration Job, db-seed Job, sanity test Job
- Keycloak realm/client wiring via `keycloak-init`
- AWE callback secret seeding into shared AWE database at install time

**What the overlay contributes:**

| Contribution | How provided |
|---|---|
| Docker image with domain model | Overlay Dockerfile (`FROM openg2p/openg2p-registry-*`) |
| Domain data model (models, schemas, services) | Python extension package (injected via `REGISTRY_EXTENSION_MODULE`) |
| Master Data domain selector | `geoSeed.domains: [agriculture]` or `[disability]` etc. in values |
| AWE policy sample data | `awe_meta_data/` directory in db-seed |
| Analytics SQL, dashboard ZIP | Helm templates (ConfigMaps, `analytics-jobs.yaml`) |
| VC credential card SVG | `files/pdf-templates/` directory |
| Helm values overlay | `values.yaml` with pinned platform subchart version |

**Lockstep versioning enforcement:**

The overlay Docker images build `FROM openg2p/openg2p-registry-*` at a specific platform version; `Chart.yaml` pins the same platform version as a subchart dependency. For Farmer and Disability registries, a CI test (`test/test_rp_pin_lockstep.py`) fails the build if these two references diverge — deliberate drift is possible, silent drift is not.

**Analytics as ConfigMaps (not images):**

Dashboard and maps content ship as Helm ConfigMaps (ZIP bundles, SQL query files) that platform-managed Jobs mount at install time. This decouples the registry's release from the analytics infrastructure (Superset, G2P Insights) release. The registry chart does not need to know that an analytics service exists; Insights reads the ConfigMap when it installs.

**The seeding vs. configuration naming problem (documented in Farmer Registry):**

[`docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md) documents that most `db-seed` steps are required production configuration (register SQL, AWE policy, reporting views, Superset dashboards) rather than optional demo data. The name `loadSampleData` applies only to the `load_sample_data.py` script and profile images. The misleading naming is preserved for compatibility; the design intent is documented. This matters for production operators who may skip "seed" steps believing them to be demo-only.

## Variants and decisions

**Consent enforcement flag is per-registry**: Agents Registry disables it by design. Farmer, Disability, and Crop Sown registries enable it. The flag is a single values override.

**Activity registry vs person registry**: Crop Sown demonstrates the platform supports append-only event registers (Cluster → crop-season activities) as well as person/household registers.

**VC issuance is gating-flag optional**: A single values override enables the Agent Portal API once Inji Certify + eSignet infrastructure is in place. The credential card SVG template is shipped regardless, preserving the layout for future activation.

## Related concepts

- [[comparison-registry-domain-extensions]] — side-by-side of all four domain registries
- [[concept-openg2p-modules]] — the registry platform in the full module map
- [[concept-openg2p-deployment]] — Helm subchart pattern
- [[concept-openg2p-releases]] — lockstep versioning enforcement
- [[concept-approval-workflow]] — AWE used by all registries via the platform's callback mechanism
