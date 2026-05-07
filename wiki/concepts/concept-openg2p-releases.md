---
title: OpenG2P Release Versioning and Quality Gates
type: concept
slug: concept-openg2p-releases
sources:
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-registry-extension-pattern
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
tags:
  - releases
  - semver
  - versioning
  - helm
  - quality-gates
  - test-results
  - develop-branch
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
---
## Definition

OpenG2P uses a Semantic Versioning (SemVer) convention that tightly couples Helm chart versions, Docker image tags, and Git branch names. The active development branch is always named `develop` and corresponds to a chart and image version of `0.0.0-develop`. On release, the `-develop` pre-release suffix is dropped in lockstep across the Git tag, Helm chart version, and Docker image tag. Domain-specific registry wrappers (Farmer Registry, NSR) track the same lifecycle: their wrapper chart versions mirror the base chart's pre-release stage, and both drop the suffix together on release. Releases are validated against test case spreadsheets maintained externally (Google Sheets), with pass/fail/pending counts recorded per module before shipping.

## Where it appears

- [[entity-farmer-registry]] — branch-name-equals-version convention (`develop` → `0.0.0-develop`); base chart dependency version tracked in `Chart.yaml`; releases drop `-develop` in lockstep with base
- [[entity-national-social-registry]] — same convention; NSR and base chart drop the suffix together; Rancher `partner` annotation on chart indicates production delivery intent
- [[entity-openg2p-registry-gen2-deployment]] — umbrella chart version; sub-chart version pinning for Redis (v19.6.4) and ID Generator (v1.0.0) show versioned external dependencies
- [[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]] — Registry v4.0.0 test results spreadsheet: total test cases, pass/fail/pending counts for the Registry Staff Portal
- [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]] — OpenG2P 1.1.0 release test results across seven modules: Registry, MTS Connectors, Program Management, Self Service Portal, Service Provider Portal, ODK, Smart Scanner; 21 verified stories

## Variants and decisions

- **Chart version = Docker tag**: The convention enforces that the Helm chart version string and the default Docker image tag are always identical, eliminating version-skew bugs between the chart's template defaults and the image it pulls.
- **Lockstep release between wrapper and base**: Domain extension charts (Farmer Registry, NSR) must release in lockstep with the base `openg2p-registry` chart. The wrapper chart cannot carry a different version than the base chart version it depends on.
- **Pre-release binary**: Only two states are evidenced: pre-release (`0.0.0-develop`) and release (numbered SemVer). Numbered release candidates (e.g., `1.0.0-rc.1`) are not evidenced in the available source files.
- **Test results as external spreadsheets**: Release quality is gated on a Google Sheets spreadsheet, not a CI/CD pipeline artefact. The v4.0.0 spreadsheet covers only the Registry Staff Portal; the 1.1.0 spreadsheet covers seven modules. This suggests test scope varies per release.

## Related concepts

- [[concept-openg2p-deployment]] — Helm chart patterns and deployment lifecycle
- [[concept-registry-extension-pattern]] — how wrapper chart versioning follows the base chart

**Gap**: A dedicated versioning policy document (e.g., `RELEASE.md` or a GitBook versioning page) is not present in the ingested sources. The branch-name-equals-version convention is inferred from entity pages, not confirmed by an authoritative policy source.
