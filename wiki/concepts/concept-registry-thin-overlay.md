---
title: Registry Thin Overlay Pattern
type: concept
slug: concept-registry-thin-overlay
sources:
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/docs/seeding-vs-configuration-analysis.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/agents-registry/README.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
  - raw/repos/disability-registry/README.md
related:
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-disability-registry
  - entity-registry-platform
  - concept-openg2p-deployment
  - concept-openg2p-modules
  - concept-master-data-service-pattern
tags:
  - registry
  - helm
  - thin-overlay
  - extension
  - platform-pattern
  - architecture
  - lockstep
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/docs/seeding-vs-configuration-analysis.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

Every domain-specific registry in OpenG2P — Farmer Registry, Agents Registry, Crop Sown Registry, Disability Registry — uses an identical architectural pattern: the domain repository contributes **zero Helm templates**, declaring the shared `openg2p-registry` platform chart as its sole Helm dependency and providing only a `values.yaml` overlay. The platform chart owns all Kubernetes machinery (Deployments, Services, Ingresses, IAM registration Jobs, db-seed Jobs, sanity suite), while the domain repo contributes domain meaning: a versioned Python extension package, domain-specific Docker images, analytics jobs, seed data, credential card artwork, and configuration values. This is the "thin overlay" pattern. It is a deliberate architectural choice to track the platform version without forking infrastructure.

The extension module (the Python package carrying domain models, schemas, services, and DCI templates) is injected via the `REGISTRY_EXTENSION_MODULE` environment variable. At startup, the platform imports and activates the domain-specific registers without any change to platform code.

## Where it appears

| Registry | Extension package | Unique overlay contributions |
|---|---|---|
| [[entity-farmer-registry]] | `farmer-extension` | Farmer/land/crop models, analytics jobs, maps SQL (3 levels: region, zone, woreda positional naming), Superset dashboards, VC card SVG |
| [[entity-agents-registry]] | agriculture domain config | AWE policy seeds, VC card SVG, agriculture Master Data domain selector |
| [[entity-crop-sown-registry]] | crop-sown domain config | Superset dashboard ConfigMap, AWE policy seeds, ODK connector config (enabled by default) |
| [[entity-disability-registry]] | `disability-extension` | SPDCI DO.DR model (nine registers), three SPDCI-specific partner API endpoints (DO.DR.05–07), analytics jobs, maps SQL (level1 summary + level2 unmet-by-domain) |

## Variants and decisions

**CI-enforced lockstep versioning:**
Domain Docker images are built `FROM openg2p/openg2p-registry-*`; the wrapper chart pins the same platform chart version in `Chart.yaml`. Drift between the two is prohibited by a `test/test_rp_pin_lockstep.py` test that fails the build if the `Dockerfile ARG RP_VERSION` and the chart dependency version diverge. This prevents the domain pod from running code from one platform release mounted against infrastructure provisioned by another. The pin is hardcoded in `Chart.yaml` rather than CI-rewritten; a deliberate update PR is the only way to advance it.

**IAM registration as Job not Hook:**
All four domain registries set `runAsHook: false` on the IAM registration Job. The rationale, stated explicitly in Agents Registry and Crop Sown Registry source, is that Rancher fails an entire release if a post-install hook exits non-zero — even for non-critical setup tasks. The Job approach lets the install succeed and IAM setup retry independently.

**Analytics isolation via ConfigMaps:**
Maps SQL queries and Superset dashboard bundles ship as Helm ConfigMaps rather than inside the Docker image or in a separate analytics service image. An earlier design required building a registry-specific image `FROM` the G2P Insights (Evidence) builder, which created a dependency inversion: a registry pipeline would fail because an analytics release had not yet published a matching image. Making the content a ConfigMap that Insights mounts breaks the coupling — the registry chart does not need to know that Insights exists. Each release gets its own named Superset connection and titled dashboards, allowing multiple installs to coexist in one Superset instance.

**Domain-specific API extension without forking:**
Domains that need extra partner API endpoints beyond the platform's standard set inject them at startup via the extension module. The Disability Registry demonstrates this with three SPDCI-mandated endpoints (`get-disability-status`, `get-disability-details`, `get-disability-support`) attached to the platform's partner API. These endpoints reuse the platform's existing signature and consent checks without duplicating them — there is no code change to the platform itself.

**Code lists as runtime API calls, not seeded tables:**
All four registries read code lists (crop types, disability categories, geographic hierarchies, qualification codes, etc.) from Master Data Service via API at runtime rather than storing local copies. This creates a hard runtime dependency on Master Data and on the relevant domain data being pre-loaded there. The benefit is a single source of truth across all registries and no data divergence between deployments. The crop-sown and farmer registries document this explicitly: records with unknown codes are rejected if the agriculture domain has not been loaded into Master Data.

**Materialized views for analytics:**
Registries that have analytics surfaces (Farmer, Disability) use materialized views rather than live queries for dashboard and map workloads. Refreshing `CONCURRENTLY` avoids blocking active readers; a CronJob resolves the dependency order from `pg_depend` at runtime rather than a hand-maintained list, preventing silent half-updates when a child view is refreshed before the parent it reads.

**"db-seed" is primarily configuration, not sample data:**
The analysis documented for the Farmer Registry ([`docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md)) applies across the pattern: what is called "seeding" is predominantly required configuration (register schema SQL, AWE policy, reporting views, Superset dashboards) that must run on every install including production. Only `load_sample_data.py` and profile images are genuinely optional demo data. The naming is baked into image names and Job names across repositories and is deferred to a deliberate breaking-change release to correct.

**Consent enforcement is registry-specific:**
Agents Registry explicitly disables consent enforcement (`consentEnabled: false`) because agents are institutional records managed by program staff, not user-consented data shared with external partners. Partner signature validation remains enabled so inbound data sources are still authenticated. The other three registries enable consent enforcement, reflecting their role in sharing subject data with external partners.

## Related concepts

- [[concept-openg2p-deployment]] — Helm subchart pattern and chart dependency mechanics
- [[concept-openg2p-modules]] — what each module does in the delivery chain
- [[concept-master-data-service-pattern]] — the Master Data / catalogue dependency all registries share for code lists
