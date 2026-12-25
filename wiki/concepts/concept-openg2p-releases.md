---
title: OpenG2P Release Versioning and Quality Gates
type: concept
slug: concept-openg2p-releases
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/disability-registry/README.md
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-modules
  - concept-openg2p-deployment
  - concept-registry-platform-pattern
  - concept-openg2p-security
tags:
  - releases
  - versioning
  - semver
  - helm
  - quality-gates
  - testing
  - lockstep
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P uses **Semantic Versioning (SemVer)** for Helm chart releases and Docker images. Helm chart versions and Docker image tags are maintained in **lockstep** for modules that build on a shared base image. Quality gates include module-level test execution tracked in spreadsheets, platform-level penetration tests with verified re-tests, and CI-enforced lockstep checks. A named platform release (e.g., `1.1.0`) spans multiple modules and uses a cross-module test tracker.

## Where it appears

**Helm chart vs Docker image lockstep:**

Domain registries that extend `openg2p-registry` demonstrate the lockstep pattern most clearly. The Farmer Registry chart pins a specific openg2p-registry chart version (e.g., `1.3.3-rc.932` in `Chart.yaml`) as a subchart dependency; the Farmer Registry Docker images are built `FROM openg2p/openg2p-registry-*` at the same platform version. If these two version references diverge, a CI test (`test/test_rp_pin_lockstep.py`) fails the build. This prevents silent drift where a pod runs code from one platform release against infrastructure provisioned by another. ([[entity-farmer-registry]], [[entity-disability-registry]])

**RC versioning**: The crop-sown-registry `Chart.yaml` pins version `1.3.3-rc.932`, showing that domain registry charts can ship against release-candidate platform versions.

**G2P Bridge versioning:**

G2P Bridge has a versioned release history at [[source-gitbook-g2p-bridge-versions]]. A critical naming distinction: the current chart is `openg2p-bridge`; the legacy incompatible chart is `openg2p-g2p-bridge`. Operators must distinguish these when upgrading.

**Platform release quality gates:**

Named platform releases are tracked in cross-module QA spreadsheets:

| Release | Modules covered | Source |
|---|---|---|
| OpenG2P 1.1.0 | Registry, MTS Connectors, Program Management, Self Service Portal + 3 more (7 total) | [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]] |
| Registry v4.0.0 | Registry Staff Portal | [[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]] |

The 1.1.0 tracker records test case counts, pass/fail/pending results, and linked story IDs per module.

**SPAR-specific performance quality gates:**

SPAR Mapper performance is benchmarked before each release using pod-count vs throughput matrices. Sources:
- Resource configuration benchmark (1 / 2 / 4 pods): [[source-gdrive-sheet-14ahrtx-bht44ulzwgex3ewj3we9evrx4ltcvwezby-w]]
- Mapper Resolve API latency/throughput matrix (1,000–20,000 records per request, varying concurrency): [[source-gdrive-sheet-1obbcjhrd7clkqm5uptc-5lqfzabgin0o3w-tmijmzig]]
- Functional test cases (48 scenarios, link / resolve / update / unlink): [[source-gdrive-sheet-1iw33x00sefw1eij5mcb9w0ran627fwv5ejmrv6mwo2u]]
- Extended functional test cases (92 scenarios): [[source-gdrive-sheet-1j0yzkklpoxuvdimnyt43jxrxujwtb2x4ltswoknhfta]]

**G2P Bridge regression sanity suite:**

The G2P Bridge ships a black-box `pytest` regression suite that runs against a live deployed Bridge instance at three levels: smoke (L0), contract (L1), and end-to-end (L2). It operates on live URLs rather than mocked environments. See [[source-gitbook-g2p-bridge-development-testing-regression-sanity-suite]].

**Security penetration tests as a release quality gate:**

Third-party GHSC penetration tests with verified re-tests form a release quality gate for the four main platform applications. See [[concept-openg2p-security]] for details.

## Variants and decisions

**What is thin in the current wiki:** No CHANGELOG files were included in the ingested repo set. The relationship between git tags, Helm chart versions, and Docker image digest SHAs is implied by the lockstep pattern but not fully documented across all modules. Release notes format and changelog conventions are not visible from available sources.

**db-seed vs demo data boundary:** The Farmer Registry documentation ([[entity-farmer-registry]], [`docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md)) documents that most "db-seed" steps are required production configuration, not optional demo data. The naming is preserved for compatibility but the boundary is explicitly documented. This distinction is relevant to release validation — testers must distinguish required configuration runs from optional sample-data loads.

## Related concepts

- [[concept-registry-platform-pattern]] — the lockstep versioning pattern for domain registries
- [[concept-openg2p-deployment]] — how charts are deployed
- [[concept-openg2p-security]] — penetration tests as release quality gates
