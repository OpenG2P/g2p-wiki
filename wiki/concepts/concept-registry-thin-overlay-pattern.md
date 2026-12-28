---
title: Registry Thin Overlay Pattern
type: concept
slug: concept-registry-thin-overlay-pattern
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/docs/seeding-vs-configuration-analysis.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/disability-registry/README.md
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
  - raw/repos/agents-registry/README.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/app-readme.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
  - raw/repos/catalogue-customisations/README.md
related:
  - entity-farmer-registry
  - entity-disability-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-catalogue-customisations
  - concept-openg2p-modules
  - concept-openg2p-deployment
  - comparison-registry-variants
tags:
  - pattern
  - helm
  - extension
  - registry
  - overlay
  - architecture
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/docs/seeding-vs-configuration-analysis.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/catalogue-customisations/blob/ac1796f1e8307e8c2cc5234fd732405409059521/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

The Registry Thin Overlay Pattern is OpenG2P's standard approach for building domain-specific registries without forking the platform. A domain registry repository contributes **zero Kubernetes templates** — it is a Helm values overlay on the versioned `openg2p-registry` platform subchart, plus optionally a Python extension package with domain-specific models, seed metadata, and analytics artefacts. All deployment infrastructure, IAM wiring, db-seed machinery, and sanity tests are inherited from the platform subchart unchanged. Upgrading the platform subchart automatically upgrades infrastructure for all domain registries. Domain-specific changes (models, code lists, dashboards, credential card artwork) are isolated in the domain repo. The same pattern is applied to the Catalogue UI via [[entity-catalogue-customisations]].

## Where it appears

All four registry entities in the current wiki follow this pattern:

- [[entity-farmer-registry]] — Python `farmer-extension` package loaded via `REGISTRY_EXTENSION_MODULE` env var. Zero Helm templates. Analytics (materialized views, Superset dashboards, Maps SQL) shipped as Helm ConfigMaps. Lockstep versioning enforced by `test/test_rp_pin_lockstep.py`. The rationale is explicit in [`docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md): what is called "seeding" is predominantly required configuration that must run on every install; only sample data is genuinely optional.
- [[entity-disability-registry]] — `disability-extension` Python package. Nine SPDCI registers. Analytics (materialized reporting views `dr_rpt_person`, `dr_rpt_support_need`, plus generated entity views). Same lockstep CI enforcement. Dependency order for view refresh resolved from `pg_depend` at runtime rather than a hand-maintained list.
- [[entity-agents-registry]] — values-only overlay; no Python extension package. Domain identity delivered entirely through Master Data codes (`AGENT_*`), AWE policy seeds, and an SVG credential card template in a Helm ConfigMap. Agent Portal API (VC issuance) is off by default.
- [[entity-crop-sown-registry]] — values overlay; no Helm templates; Superset dashboard bundle shipped as a binary ZIP ConfigMap via a `helm.sh/hook`. Domain identity: Cluster register + crop season activity register.

The pattern also appears in UI customisation:
- [[entity-catalogue-customisations]] — overlay-without-forking for the Master Data Service UI: a pinned upstream ref + `ui-overrides/` directory + build script produces a custom Docker image. `ui-protected-paths.txt` prevents overrides to security-critical infrastructure (sign-in pages, CSRF handlers, API proxy).

## Variants and decisions

**Three extension points** visible across registries:

1. **Python package via `REGISTRY_EXTENSION_MODULE`** — used by Farmer and Disability Registries. Domain models, schemas, services, seed metadata, and DCI templates are packaged as a standard Python wheel installed into the platform image at build time (Dockerfile `FROM openg2p/openg2p-registry-*`). The platform loads the package at startup.

2. **Values-only overlay, no code extension** — used by Agents Registry. Domain identity comes from Master Data codes + AWE metadata + SVG template. The platform provides all logic; the domain repo provides only configuration values.

3. **Values overlay + analytics artefacts in ConfigMaps** — Crop Sown and Farmer Registries. Maps SQL queries and dashboard ZIPs are shipped as ConfigMap artefacts rather than inside Docker images. This breaks the coupling between the registry's CI/CD pipeline and the analytics platform's (G2P Insights/Evidence) release pipeline. An earlier design that shipped maps SQL inside a container image created a dependency inversion where a registry's pipeline would fail because an analytics release had not yet published a matching image.

**Code list strategy**: Domain registries do NOT seed attribute code lists locally. All coded attributes (crop types, disability codes, agent qualifications) are fetched live from Master Data Service (MDS/Catalogue) at runtime. Avoids data divergence; the cost is a hard runtime dependency on MDS. If MDS is unavailable or the relevant domain has not been loaded, activity validation fails.

**Tradeoff**: The thin overlay pattern makes infrastructure upgrades seamless and reduces the surface area that can drift from the platform. The tradeoff is that any structural change to the registry platform API (new required env var, changed subchart API) becomes a breaking change for all domain registries simultaneously, requiring coordinated release management.

**IAM registration as a Job, not a Hook**: Both Farmer and Agents Registries configure the IAM registration step as `runAsHook: false` (a Kubernetes Job, not a Helm post-install hook) to avoid a Rancher bug where post-install hooks can fail an entire release. This is a platform-wide pattern, not a registry-specific workaround.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-deployment]]
- [[comparison-registry-variants]]
- [[entity-catalogue-customisations]]
