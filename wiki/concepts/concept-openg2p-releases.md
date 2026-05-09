---
title: OpenG2P Release Versioning and Quality Gates
type: concept
slug: concept-openg2p-releases
sources:
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-modules
  - concept-openg2p-deployment
  - concept-openg2p-security
tags:
  - releases
  - versioning
  - quality-gates
  - testing
  - semver
  - helm
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
---
## Definition

OpenG2P uses Semantic Versioning (SemVer) for both Docker images and Helm charts, with a **branch-name-equals-version convention** during pre-release development. On the `develop` branch, chart versions carry the `-develop` suffix (e.g. `0.0.0-develop`); on release, both wrapper and base chart drop the suffix in lockstep. Quality assurance uses structured manual test-case spreadsheets with pass/fail/pending counts per module and story, plus third-party penetration testing as a production-readiness gate. The Registry module has its own version series (v4.x for Gen2) that is distinct from the broader multi-module platform version series (1.x).

## Where it appears

- [[entity-farmer-registry]] and [[entity-national-social-registry]] — both demonstrate the branch-equals-version convention in `Chart.yaml`; both track `0.0.0-develop` against base chart `0.0.0-develop` on the develop branch
- [[entity-openg2p-registry-gen2-deployment]] — umbrella chart tracks sub-chart dependency versions (e.g. Redis 19.6.4, ID Generator v1.0.0)
- [[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]] — Registry v4.0.0 test results spreadsheet; tracks Staff Portal module with total/pass/fail/pending counts
- [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]] — OpenG2P 1.1.0 release test results; 7 modules (Registry, MTS Connectors, Program Management, Self Service Portal, Service Provider Portal, ODK, Smart Scanner); 21 verified stories
- [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]] — June 2025 security assurance letter; penetration testing as production-readiness gate

## Variants and decisions

**Branch-equals-version convention:**
The develop branch chart version is `0.0.0-develop`. Any consumer pinned to this version tracks HEAD of the develop branch. On release, wrapper chart and base chart coordinate to drop `-develop` in lockstep — this tight coupling means a domain wrapper (Farmer, NSR) and the base Registry chart always share the same release lifecycle stage. The convention is enforced by the branching strategy, not tooling.

**Helm chart vs. Docker tag vs. git tag:**
The chart's `appVersion` field records the Docker image tag for the release. Helm chart versions and Docker image tags are aligned at release time. Git tags are not explicitly described in ingested sources but are implied by the branch-equals-version convention.

**Two version streams:**
- Registry Gen2 version series: v4.0.0, v4.1.0 (visible in release notes filenames from git status). Covers the Registry-specific Helm chart and its Docker images.
- Platform version series: 1.1.0 (visible in the multi-module test spreadsheet). Covers a combined release of Registry + PBMS + SPAR + additional modules. These two series are not interchangeable.

**Quality gates:**
- Manual test execution is tracked in spreadsheets per release. The Registry v4.0.0 spreadsheet records staff-portal test case results. The 1.1.0 spreadsheet covers 7 modules with story-level granularity.
- Penetration testing (GHSC) is a production-readiness gate: all four core applications completed re-testing before the June 2025 assurance letter was issued.
- No CI-enforced automated test pass rate is documented in ingested sources; test tracking is a manual pre-release step.

**Gaps:**
- The exact relationship between Helm chart versioning and Docker Hub image publishing is inferred from patterns, not explicitly documented in ingested sources.
- Registry v4.1.0 release notes exist (referenced in git status) but were not fully ingested at the time of this synthesis.
- CI/CD pipeline specifics (GitHub Actions trigger conditions, automated chart publishing to Rancher catalog) are not yet ingested.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-modules]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-security]]
