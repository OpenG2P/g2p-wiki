---
title: OpenG2P Release Versioning and Quality Gates
type: concept
slug: concept-openg2p-releases
sources:
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-modules
  - concept-openg2p-security
tags:
  - releases
  - versioning
  - semver
  - helm
  - test-results
  - quality-gates
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
---
## Definition

OpenG2P uses semantic versioning across three artefact types — Git tags, Docker image tags, and Helm chart versions — with a convention that ties them together: the branch name equals the chart version suffix during development (`develop` branch → `0.0.0-develop`), and both drop the `-develop` suffix simultaneously on release. Quality gates include manual test-result spreadsheets per release and third-party penetration re-tests before security assurance letters are issued. Release notes are tracked at the Helm chart and repository level.

## Where it appears

- [[entity-openg2p-registry-gen2-deployment]] — chart version follows the branch convention; sub-chart dependency versions pinned in `Chart.yaml`
- [[entity-farmer-registry]] — wrapper chart version `0.0.0-develop` tracking the base `openg2p-registry` chart at `0.0.0-develop`; both released in lockstep
- [[entity-national-social-registry]] — same lockstep versioning; NSR tracks `openg2p-registry` at `0.0.0-develop`
- [[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]] — Registry v4.0.0 test results spreadsheet: Registry Staff Portal module, pass/fail/pending counts
- [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]] — OpenG2P 1.1.0 release test results: 7 modules (Registry, MTS Connectors, Program Management, Self Service Portal, Service Provider Portal, ODK, Smart Scanner), 21 verified stories
- [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]] — security assurance letter is a quality gate required before a security-assured release can be claimed

## Variants and decisions

- **Branch-name-equals-version**: During development, `develop` branch produces `0.0.0-develop` chart and image tags. This makes it unambiguous which artefact corresponds to which lifecycle stage. On release, both the wrapper chart and the base chart drop `-develop` in lockstep — bumping the wrapper chart's base-dependency version is the one change that signals a release.
- **Helm chart vs Docker vs Git tag relationship**: Helm chart version, Docker image tag, and Git tag are intended to be in sync per release. The deployment chart pins specific image tags per component in `values.yaml`, making a Helm release the single source of truth for the combined component versions.
- **Test results as spreadsheets**: Release quality is evidenced by test result spreadsheets (Google Sheets) tracking test cases, pass/fail/pending counts per module. These are external to the codebase and exist in Google Drive rather than CI artefacts. This is a process gap — test results are not automatically linked to a release artefact.
- **Penetration re-test as quality gate**: For security-sensitive releases, GHSC performed an initial pen test → remediation → re-test cycle before issuing the assurance letter. This is an out-of-band quality gate for security claims, not part of automated CI.
- **Audit manager availability**: The audit-event emission feature (`global.auditEnabled`) is noted in the deployment chart as available from staff-portal-api `1.1.x` — indicating that minor version bumps within the `1.x` series carry functional additions, not just fixes.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-modules]]
- [[concept-openg2p-security]]
