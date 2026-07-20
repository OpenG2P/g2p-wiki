---
title: OpenG2P Release Versioning and Quality Gates
type: concept
slug: concept-openg2p-releases
sources:
  - raw/repos/g2p-bridge/README.md
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/id-generator/charts/openg2p-id-generator/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - entity-g2p-bridge
  - entity-charts
tags:
  - versioning
  - releases
  - semver
  - helm
  - quality
  - testing
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/charts/openg2p-id-generator/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/Chart.yaml
---
## Definition

OpenG2P components follow Semantic Versioning for releases, with separate version strings for the application (Docker image tag), the Helm chart, and the git tag. On the `develop` branch, chart versions follow the pattern `0.0.0-develop` with a build suffix (e.g., `0.0.0-develop.42+`), indicating pre-release builds. Production releases carry stable semver tags. G2P Bridge is the most explicitly documented module on versioning: it uses a GitLab-generated changelog page as the canonical version reference rather than maintaining version history in the GitBook documentation. Docker images and Helm charts are published to a GitLab container/Helm registry. Quality gates before release include functional test case execution (with results tracked in spreadsheets), a regression sanity suite for G2P Bridge, and third-party penetration testing for major releases. The wiki is currently light on cross-module release coordination details; this page is a thin stub with a `confidence: low` flag to signal that gap.

## Where it appears

**G2P Bridge versioning:**
- Moved from GitHub to GitLab for all releases; chart registry is `openg2p/charts` on GitLab (not the old GitHub Pages repo).
- Version history maintained in a GitLab-generated changelog; the GitBook page [[source-gitbook-g2p-bridge-versions]] is an intentional pointer to that external page, not a mirror of it.
- Testing: four complementary layers — unit tests (CI on every commit), regression sanity suite (black-box, deployed system), API walkthrough (Postman, manual), and functional tests. See [[source-gitbook-g2p-bridge-development-testing-readme]].

**Registry versioning:**
- Registry v4.0.0 QA test results tracked in a spreadsheet. See [[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]].
- Release 1.1.0 had a cross-module test tracker covering seven modules: Registry, MTS Connectors, Program Management, Self Service Portal, and others. See [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]].

**SPAR testing:**
- Functional test suites exist for the Account Mapper API (48–92 scenarios). See [[source-gdrive-sheet-1iw33x00sefw1eij5mcb9w0ran627fwv5ejmrv6mwo2u]] and [[source-gdrive-sheet-1j0yzkklpoxuvdimnyt43jxrxujwtb2x4ltswoknhfta]].
- Performance benchmarks for the Mapper resolve API. See [[source-gdrive-sheet-1obbcjhrd7clkqm5uptc-5lqfzabgin0o3w-tmijmzig]].

**Security gate:**
- Third-party penetration testing by GHSC was a quality gate for the platform's Q2 2025 release period; retests confirmed remediation before the June 2025 assurance letter was issued. See [[concept-openg2p-security]].

**Develop branch convention:**
- All helm charts in entity structural files on the `develop` branch use `appVersion: 0.0.0-develop` and `version: 0.0.0-develop`. This is a consistent develop-branch naming convention across all modules.
- The `openg2p-packaging` shared workflow repo drives Docker build, tag, and push CI across multiple service repos. See [[source-gitbook-deployment-deployment-guide-automatic-build-and-upload-of-private-dockers]].

## Variants and decisions

**Test results in spreadsheets, not the wiki**: QA test execution results are tracked in Google Sheets (linked from this wiki as `source-gdrive-sheet-*` pages). This is the actual quality gate artefact; the wiki captures pointers, not duplicates of the data.

**Gap — cross-module release coordination**: How module releases are coordinated (whether there is a platform-level release calendar, compatibility matrices between module versions, or a shared CI pipeline gate) is not documented in the current ingested sources. This is flagged as an open question.

## Related concepts

- [[concept-openg2p-deployment]]
- [[concept-openg2p-security]]
- [[concept-openg2p-platform]]
