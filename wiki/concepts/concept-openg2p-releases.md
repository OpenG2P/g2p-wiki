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
  - concept-openg2p-modules
tags:
  - releases
  - versioning
  - quality
  - testing
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
---
## Definition

OpenG2P uses a branch-name-equals-version convention for pre-release artefacts: the `develop` branch produces charts and Docker images tagged `0.0.0-develop`. On release, all charts in the release group drop the `-develop` suffix in lockstep — an NSR or Farmer Registry release requires bumping both the thin-wrapper chart and the base `openg2p-registry` chart to the same release version simultaneously. Thin-wrapper charts (Farmer Registry, NSR) declare a dependency on a published base chart version in `Chart.yaml`; bumping that dependency is the mechanism by which base-platform upgrades propagate to domain wrappers. Test results for releases are recorded in spreadsheets: the Registry v4.0.0 release has a results sheet tracking pass/fail/pending counts for the Registry Staff Portal; the OpenG2P 1.1.0 release records results across seven modules (Registry, MTS Connectors, Program Management, Self Service Portal, Service Provider Portal, ODK, Smart Scanner) with 21 verified stories. The detailed conventions for Semantic Versioning, the Helm chart version / Docker image tag / git tag relationship, and the release pipeline mechanics are not well-documented in the currently ingested sources — this page needs review once release process documentation is ingested.

## Where it appears

- [[entity-farmer-registry]] — Documents the `develop`-branch = `0.0.0-develop` convention and lockstep release pattern
- [[entity-national-social-registry]] — Same convention; NSR described as tracking `0.0.0-develop` pre-release with synchronised release drops
- [[entity-openg2p-registry-gen2-deployment]] — Helm chart with pinned sub-chart dependency versions
- [[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]] — Registry v4.0.0 test results spreadsheet
- [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]] — OpenG2P 1.1.0 release test results across seven modules
- [[source-gitbook-deployment-deployment-guide-automatic-build-and-upload-of-private-dockers]] — GitHub Actions pipeline for Docker image build and publish on PR merge

## Variants and decisions

- **Pre-release tagging**: `0.0.0-develop` is used on the `develop` branch for both chart version and appVersion, making all develop-branch artefacts co-installable without version conflicts.
- **Lockstep release coordination**: thin-wrapper charts must be released in lockstep with the base chart they depend on. No CI automation enforcing this is visible in the ingested sources — it appears to be a manual coordination step.
- **Test quality gate format**: pass/fail/pending counts in spreadsheets are the documented quality gate artefact. The specific pass-rate threshold required to cut a release is not documented in ingested sources.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-modules]]
