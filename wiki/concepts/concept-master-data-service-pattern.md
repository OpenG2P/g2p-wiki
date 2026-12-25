---
title: Master Data Service Pattern
type: concept
slug: concept-master-data-service-pattern
sources:
  - raw/repos/farmer-registry/README.md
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
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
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
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

The Master Data Service (MDS) — also called the OpenG2P Catalogue — is the shared code-list and reference-data service that all OpenG2P domain registries and the OpenAgriStack Exchange use as a runtime source of truth for coded field values. Rather than each registry seeding its own copy of crop types, disability classifications, geographic hierarchies, or agent qualification categories, every domain registry reads these live from MDS via API at record creation and validation time. MDS is not a lookup table that lives inside each service; it is a central authority that the entire platform shares. Country packs supply domain-specific datasets (e.g., the `agriculture` domain) that are loaded into MDS during installation, making MDS the injection point for all country-specific configuration.

In the OpenAgriStack, MDS operates under the name **OpenAgriStack Catalogue** ([[source-gitbook-open-agri-stack-architecture-catalogue]]) but is the same service.

## Where it appears

**Consumers — every domain registry reads MDS at runtime:**
- [[entity-farmer-registry]] — crop commodity codes (`CROP_COMMODITY`), source-of-income codes, cooperative types, all read live from MDS; no local attribute tables (this is the state as of 2026-10-03; the transition is documented in [`docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md))
- [[entity-agents-registry]] — all agent coded fields (`AGENT_*`) come from the country pack's agriculture domain in MDS; the database holds no local copy
- [[entity-crop-sown-registry]] — crop codes, season codes, seed types, fertiliser types, pest/disease codes all read from MDS; explicitly noted in values comments that the `agriculture` domain must be pre-loaded or activity validation will reject records with unknown codes
- [[entity-disability-registry]] — SPDCI code lists (CD.DR.01–CD.DR.15 plus CD.COM) are defined in `dci_crosswalk.py` in the disability extension; at deploy time these are loaded into MDS. The registry reads them back from MDS for validation. Code lists are maintained as one Python table per list in `dci_crosswalk.py` and are the single source of truth for both Jinja DCI templates and stored code values.

**Deployment:**
MDS is installed as part of `openg2p-commons-services` (not `openg2p-commons-base`). [[entity-catalogue-customisations]] provides the pattern for injecting deployment-specific UI overrides into the MDS admin interface without forking the upstream `master-data-service` repo.

**OpenAgriStack Catalogue:**
In the OpenAgriStack multi-department architecture, the Catalogue is the common vocabulary shared between all department registries and the Composite. Any code list used in a Composite use-case response must be defined in MDS ([[source-gitbook-open-agri-stack-architecture-catalogue]]).

## Variants and decisions

**Live lookup vs local seeding — a deliberate tradeoff:**
The choice to read from MDS at runtime (rather than seeding values locally at install time) ensures consistent code lists across all registries in a deployment. The cost is a hard runtime dependency: a registry that cannot reach MDS cannot validate records against coded fields. [[entity-crop-sown-registry]] makes this tradeoff explicit in its values comments.

**Domain loading as prerequisite:**
Country packs supply domain seeds (e.g., `geoSeed.domains: [agriculture]`). These must be loaded into MDS before any registry that uses that domain can accept records. Installation order matters: MDS with country pack data first, then domain registries. No runtime guard prevents a registry from starting without its domains pre-loaded; the failure manifests at record validation time.

**UI customisation without forking:**
[[entity-catalogue-customisations]] provides the standard pattern: deployment-specific file additions or replacements go under `ui-overrides/` at the same paths they occupy in the upstream source tree, a custom Docker image is built combining the pinned upstream UI source and the overrides, and that image is deployed via the `masterData.masterDataUi.image` Helm value in `openg2p-commons-services`. The upstream catalogue keeps publishing its own UI image; the customisation repo layers on top without touching the upstream code. The `ui-protected-paths.txt` file enforces a hard boundary — overrides may not replace sign-in pages, CSRF handlers, or API proxy configuration, preventing the customisation mechanism from inadvertently breaking security-critical infrastructure.

**Single source of truth for SPDCI code lists:**
In [[entity-disability-registry]], the SPDCI standard's 15+ code lists are maintained as one Python table per list in `dci_crosswalk.py`. These are loaded into MDS at deploy time and are the canonical source for both Jinja DCI response templates and stored code values. A mismatch between `dci_crosswalk.py` and the loaded MDS data would cause silent failures in DCI template rendering; keeping them in lockstep is a known maintenance discipline.

**MDS as OpenAgriStack Catalogue — same service, different name:**
The Catalogue in OpenAgriStack documentation is the Master Data Service deployed under the exchange namespace. The agricultural datasets (crops, varieties, pest classifications, season calendars) that department registries use are the same code lists that the Composite's use-case responses reference. This shared vocabulary is what makes cross-registry queries coherent.

## Related concepts

- [[concept-registry-thin-overlay]]
- [[concept-openg2p-modules]]
- [[comparison-openagristack-architecture]]
- [[entity-registry-platform]]
- [[source-gitbook-open-agri-stack-architecture-catalogue]]
