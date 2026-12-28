---
title: Master Data Service Pattern
type: concept
slug: concept-master-data-service-pattern
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/docs/seeding-vs-configuration-analysis.md
  - raw/repos/agents-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/disability-registry/README.md
  - raw/repos/catalogue-customisations/README.md
  - raw/repos/catalogue-customisations/helm/commons-services-values.yaml
related:
  - entity-master-data-service
  - entity-catalogue-customisations
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-disability-registry
  - concept-registry-thin-overlay
  - concept-openg2p-modules
  - comparison-openagristack-architecture
  - source-gitbook-open-agri-stack-architecture-catalogue
tags:
  - master-data
  - code-lists
  - catalogue
  - configuration
  - country-pack
  - shared-service
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/docs/seeding-vs-configuration-analysis.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/catalogue-customisations/blob/ac1796f1e8307e8c2cc5234fd732405409059521/README.md
  - >-
    https://github.com/OpenG2P/catalogue-customisations/blob/ac1796f1e8307e8c2cc5234fd732405409059521/helm/commons-services-values.yaml
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

The Master Data Service (MDS) — also called the OpenG2P Catalogue — is the shared code-list and reference-data service that all OpenG2P domain registries and the OpenAgriStack Exchange use as a runtime source of truth for coded field values. Rather than each registry seeding its own copy of crop types, disability classifications, geographic hierarchies, or agent qualification categories, every domain registry reads these live from MDS via API at record creation and validation time. MDS is not a lookup table that lives inside each service; it is a central authority that the entire platform shares. Country packs supply domain-specific datasets (e.g., the `agriculture` domain) that are loaded into MDS during installation, making MDS the injection point for all country-specific configuration.

In the OpenAgriStack, MDS operates under the name **OpenAgriStack Catalogue** ([[source-gitbook-open-agri-stack-architecture-catalogue]]) but is the same service.

## Where it appears

**Consumers — every domain registry reads MDS at runtime:**
- [[entity-farmer-registry]] — crop commodity codes (`CROP_COMMODITY`), source-of-income codes, cooperative types, all read live from MDS; the registry holds no local attribute tables. The transition from seeding to live reads is documented in [`docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md), which reveals that what was labelled "db-seed" for attribute values is predominantly required configuration (register schema SQL, AWE policy, reporting views, Superset dashboards), not optional demo data. The naming is baked into image and Job names across four repos; a correction is deferred to a deliberate breaking-change release.
- [[entity-agents-registry]] — all agent coded fields (`AGENT_*`) come from the country pack's agriculture domain in MDS; the database holds no local copy of any code list
- [[entity-crop-sown-registry]] — crop codes, season codes, seed types, fertiliser types, pest/disease codes all read from MDS; the values comments note explicitly that the `agriculture` domain must be pre-loaded or activity validation will reject records with unknown codes (`geoSeed.domains: [agriculture]`)
- [[entity-disability-registry]] — SPDCI code lists (CD.DR.01–CD.DR.15 plus CD.COM) are defined in `dci_crosswalk.py` as one Python table per list and loaded into MDS at deploy time; the registry reads them back from MDS for validation. This makes `dci_crosswalk.py` the single source of truth for both Jinja DCI templates and stored code values — a mismatch between the two is a known silent failure mode.

**Deployment:**
MDS is installed as part of `openg2p-commons-services` (not `openg2p-commons-base`). [[entity-catalogue-customisations]] provides the pattern for injecting deployment-specific UI overrides into the MDS admin interface without forking the upstream `master-data-service` repo — the overlay-without-forking pattern described below.

**OpenAgriStack Catalogue:**
In the OpenAgriStack multi-department architecture, the Catalogue is the common vocabulary shared between all department registries and the Composite. Any code list used in a Composite use-case response must be defined in MDS ([[source-gitbook-open-agri-stack-architecture-catalogue]]).

## Variants and decisions

**Live lookup vs local seeding — a deliberate tradeoff:**
Reading from MDS at runtime ensures consistent code lists across all registries in a deployment. The cost is a hard runtime dependency: a registry that cannot reach MDS cannot validate records against coded fields. [[entity-crop-sown-registry]] makes this explicit in its values comments. The [[entity-farmer-registry]] [`docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md) documents the full history of this design decision and distinguishes required configuration (the vast majority of "db-seed" steps) from optional demo data (`load_sample_data.py` and profile images).

**Domain loading as the country-pack injection point:**
Each domain (e.g., `agriculture`, `disability`) is loaded into MDS as a country pack at install time. The domain selector (`geoSeed.domains`) in a registry's values specifies which domain(s) must be pre-loaded. This is the mechanism by which OpenG2P's domain-agnostic platform becomes country- and program-specific without forking the core service.

**MDS in commons-services, not commons-base:**
MDS is an application-layer service (runs with a database, an admin UI, and an API) rather than pure infrastructure, so it belongs in `commons-services`. Operators who need a minimal footprint without the full application layer can omit `commons-services`; they lose MDS and must handle code lists another way.

**Overlay-without-forking for UI customization:**
[[entity-catalogue-customisations]] provides a build pattern to customise the MDS admin UI for a deployment without maintaining a fork. A `ui-source.json` pins the upstream ref; `ui-overrides/` holds deployment-specific files at the same path as the upstream source tree; a custom Docker image is built and deployed in place of the standard MDS UI image. `ui-protected-paths.txt` prevents overrides from touching sign-in pages, CSRF handlers, or API proxy configuration — enforcing a hard boundary around security-critical infrastructure.

**Code lists as single source of truth:**
All code lists (SPDCI disability types, `AGENT_*` qualification codes, crop varieties, season codes) are defined in one authoritative file per list and loaded into MDS. Services read back from MDS rather than maintaining their own copy. Any divergence between the definition file and the MDS contents is a known failure mode that shows up at validation time for new records, not at registration time for existing ones.

## Related concepts

- [[concept-registry-thin-overlay]] — the design pattern that makes domain registries thin wrappers over the platform, consuming MDS at runtime rather than duplicating code lists locally
- [[concept-openg2p-modules]] — the platform-level context in which MDS operates as the shared vocabulary
- [[comparison-openagristack-architecture]] — multi-department architecture where MDS / OpenAgriStack Catalogue is the shared vocabulary across all registries and the Composite
- [[entity-catalogue-customisations]] — the overlay-without-forking build pattern for MDS UI customisation
