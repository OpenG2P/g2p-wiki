---
title: OpenG2P Release Versioning and Quality Gates
type: concept
slug: concept-openg2p-releases
sources:
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - source-gitbook-products-registry-registry-deployment-helm-chart-4-x
  - source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw
  - source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a
related:
  - concept-registry-gen2-architecture
  - concept-openg2p-modules
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
tags:
  - releases
  - versioning
  - semver
  - helm
  - testing
  - quality-gates
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - null
  - null
  - null
---
## Definition

OpenG2P uses Semantic Versioning (SemVer) for all release artefacts: Helm charts, Docker images, and git tags move together. The pre-release convention uses a **branch-name-equals-version** pattern: the `develop` branch carries version `0.0.0-develop` in `Chart.yaml`, signalling that the chart is in active development. On release, the `-develop` suffix is dropped from both the wrapper chart and its base chart dependency simultaneously, producing a clean `X.Y.Z` version. Test results are documented in Google Sheets spreadsheets linked from release documentation, with one spreadsheet per release tracking pass/fail counts per module and per test story. The Registry Helm chart 4.x line (first release 4.0.0 on 21 April 2026) corresponds to the Gen2 architecture. The 1.1.0 release spreadsheet covers 7 modules with 21 verified stories, giving a sense of the release's scope. The wiki lacks a comprehensive release notes pattern or changelog for most modules; this page is a thin placeholder for release-related knowledge.

## Where it appears

- [[entity-farmer-registry]] — `0.0.0-develop` chart version; base chart dependency also pinned to `0.0.0-develop`; both drop suffix together on release
- [[entity-national-social-registry]] — same branch-name-equals-version convention; explicitly states both sides drop the suffix in lockstep
- [[source-gitbook-products-registry-registry-deployment-helm-chart-4-x]] — Helm chart 4.0.0 released 21 Apr 2026; 6-component Gen2 architecture; documents the chart as the Kubernetes deployment package
- [[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]] — Registry v4.0.0 test results spreadsheet: Staff Portal module, total test cases with pass/fail/pending counts
- [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]] — OpenG2P 1.1.0 release test results: 7 modules (Registry, MTS Connectors, Program Management, Self Service Portal, Service Provider Portal, ODK, Smart Scanner), 21 verified stories

## Variants and decisions

- **Helm chart version vs application version** — the Helm chart version (e.g., `4.0.0`) and the container image tags may differ. The chart is the install unit; images are tagged independently. Whether they are always aligned is not confirmed in available sources.
- **Domain wrapper versioning** — wrapper charts (Farmer Registry, NSR) track the base chart's version independently. There is no monorepo tag; each repo releases separately. Version drift between wrapper and base chart is prevented by the Helm dependency constraint in `Chart.yaml`.
- **Test spreadsheets** — used as quality gates per release, linked from documentation. No automated test result publication (e.g., CI badge or API) is documented; spreadsheets are manually populated.
- **Gap**: No CHANGELOG or release-notes file is visible in the ingested structural files for Registry Gen2 components. Release notes may exist in GitHub releases rather than in-repo files.

## Related concepts

- [[concept-registry-gen2-architecture]] — the cluster whose release lifecycle this page describes
- [[concept-openg2p-deployment]] — Helm charts are the primary release artefact for deployment
