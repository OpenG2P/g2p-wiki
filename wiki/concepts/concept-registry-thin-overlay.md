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
updated: 2026-12-19T00:00:00.000Z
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
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

Every domain-specific registry in OpenG2P — Farmer Registry, Agents Registry, Crop Sown Registry, Disability Registry — uses an identical architectural pattern: the domain repository contributes **zero Helm templates**, declaring the shared `openg2p-registry` platform chart as its sole Helm dependency and providing only a `values.yaml` overlay. The platform chart owns all Kubernetes machinery (Deployments, Services, Ingresses, IAM registration Jobs, db-seed Jobs, sanity suite), while the domain repo contributes domain meaning: a versioned Python extension package, domain-specific Docker images, analytics jobs, seed data, credential card artwork, and configuration values. This is the "thin overlay" pattern. It is a deliberate architectural choice to track the platform version without forking infrastructure.

The extension module (the Python package carrying domain models, schemas, services, and DCI templates) is injected via the `REGISTRY_EXTENSION_MODULE` environment variable. At startup, the platform imports and activates the domain-specific registers without any change to platform code.

## Where it appears

| Registry | Extension | Unique overlay contributions |
|---|---|---|
| [[entity-farmer-registry]] | `farmer-extension` | Farmer/land/crop models, analytics jobs, maps SQL (3 levels), Superset dashboards, VC card SVG |
| [[entity-agents-registry]] | agriculture domain config | AWE policy seeds, VC card SVG, agriculture Master Data domain |
| [[entity-crop-sown-registry]] | crop-sown domain config | Superset dashboard ConfigMap, AWE policy seeds, ODK connector config |
| [[entity-disability-registry]] | `disability-extension` | SPDCI DO.DR model, 3 extra partner API endpoints, analytics jobs, maps SQL |

## Variants and decisions

**CI-enforced lockstep versioning:**
Domain Docker images are built `FROM openg2p/openg2p-registry-*`; the wrapper chart pins the same platform chart version in `Chart.yaml`. Drift between the two is prohibited by a `test/test_rp_pin_lockstep.py` test that fails the build if the `Dockerfile ARG RP_VERSION` and the chart dependency version diverge. This prevents the domain pod from running code from one platform release mounted against infrastructure provisioned by another.

**IAM registration as Job not Hook:**
All domain registries set `runAsHook: false` on the IAM registration Job. The rationale, stated explicitly in Agents Registry and Farmer Registry source, is that Rancher fails an entire release if a post-install hook exits non-zero — even for non-critical setup tasks. The Job approach lets the install succeed and IAM setup retry independently.

**Analytics as ConfigMap, not image:**
[[entity-farmer-registry]] ships maps SQL queries and Superset dashboard ZIPs as Helm ConfigMaps, not embedded in a container image. This decouples the analytics content release from the registry platform release: the registry chart does not need to know that the analytics service (G2P Insights/Evidence) exists; the analytics service reads the ConfigMap on install.

**Code lists read from Master Data at runtime:**
All domain registries read code lists live from the [[concept-master-data-service-pattern]] API. No local copies are seeded in the domain database. This ensures consistency across deployments at the cost of a hard runtime dependency on Master Data being pre-populated with the relevant domain. If Master Data is unavailable or the domain has not been loaded, activity validation will reject records with unknown codes.

**What "seeding" actually is:**
[[entity-farmer-registry]] documents (in `docs/seeding-vs-configuration-analysis.md`) that most db-seed steps are required configuration (register schema SQL, AWE policies, reporting views, Superset dashboards) that must run on every install including production, not optional demo data. Only sample records and profile images are genuinely optional. The naming is considered a known inaccuracy baked into image and Job names across four repos.

**Customisation ceiling:**
A domain that requires new Kubernetes services, custom routing rules, or structural platform API changes must either contribute those changes upstream to the platform or fork. All four currently-deployed domain registries stay within the overlay boundary.

## Related concepts

- [[concept-openg2p-deployment]]
- [[concept-openg2p-modules]]
- [[concept-approval-workflow-engine]]
- [[concept-master-data-service-pattern]]
- [[entity-registry-platform]]
