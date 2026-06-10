---
title: OpenG2P Release Versioning and Quality Gates
type: concept
slug: concept-openg2p-releases
sources:
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/openg2p-helm/README.md
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/id-generator/charts/openg2p-id-generator/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-openg2p-stack
  - entity-openg2p-helm
  - entity-farmer-registry
  - entity-national-social-registry
tags:
  - releases
  - versioning
  - semver
  - testing
  - quality-gates
  - helm
  - ci-cd
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-helm/blob/7a18060c94f97f97687a0fbcd8b67a74ac56ac90/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/charts/openg2p-id-generator/Chart.yaml
---
## Definition

OpenG2P follows a convention where in-development builds carry version `0.0.0-develop` on the `develop` branch, and released builds drop the `-develop` suffix and adopt a semantic version number on a release branch. Helm chart versions and Docker image tags are kept in sync per product: a product's chart version matches the Docker image it pins. Charts are published to [[entity-openg2p-helm]] (a GitHub Pages Helm repository) as part of module CI/CD pipelines. Quality gates before a release combine automated test suites (integration tests executed against live database and service instances, not mocks) with manual QA tracked in spreadsheet test-result trackers that record pass/fail/pending ratios per module.

## Where it appears

**Branch-equals-version convention:**
- [[entity-farmer-registry]] — chart at `0.0.0-develop` on `develop`; base chart dependency also pinned at `0.0.0-develop`; release drops suffix
- [[entity-national-social-registry]] — same convention; NSR subchart version `0.0.0-develop` on develop branch
- [[entity-audit-manager]] — Helm chart `0.0.0-develop` on develop branch
- [[entity-awe]] — same pattern
- [[entity-openg2p-helm]] — GitHub Pages chart repository; `index.yaml` is the authoritative catalogue of all published chart versions

**Release test trackers (quality gates):**
- [[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]] — Registry v4.0.0 QA test results: aggregate test case counts and pass/fail ratios for the Registry Staff Portal module
- [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]] — OpenG2P 1.1.0 release test tracker: 7 modules (Registry, MTS Connectors, Program Management, Self Service Portal, and others); test case counts, pass/fail/pending results, and linked story IDs

**Service-level version tables:**
- [[source-gitbook-platform-platform-services-identity-and-access-management-versions]] — IAM Service: Helm 1.0.0, released 17 April 2026; links to GitHub tag and Docker Hub image
- [[source-gitbook-platform-platform-services-master-data-service-versions]] — Master Data Service: two versions documented (1.0.0 initial April 2026; second version with known issues flagged)

**Automated test suites per service:**
- [[source-gitbook-platform-platform-services-approval-workflow-engine-testing]] — AWE: hermetic pytest smoke-test suite; in-memory SQLite + in-process ASGI transport; no Docker or Postgres required for CI
- [[source-gitbook-platform-platform-services-audit-manager-testing]] — Audit Manager: three test layers (pure unit, e2e docker compose with live Kafka+Postgres, performance)
- [[source-gitbook-platform-platform-services-id-generator-testing]] — ID Generator: API-level integration tests against a live running instance; no unit tests or mocks

## Variants and decisions

**`0.0.0-develop` as a floating pre-release pointer.** The version string signals "unreleased, from the develop branch" and allows `helm dependency update` in downstream product charts to track the tip of development by pinning this version without knowing the next release number. When a release is cut, the version is bumped to an actual SemVer string and the suffix is dropped.

**Spreadsheet-based QA alongside automated CI.** Pre-release quality gates include manually-curated test-execution spreadsheets per module, in addition to automated CI suites. The 1.1.0 tracker documents 7 modules with explicit pass/fail/pending counts. This reflects OpenG2P's government-programme context where sign-off documentation is a procurement and governance requirement, not just a technical preference.

**No single platform-version number.** Individual services have independent Helm chart version cycles (IAM at 1.0.0, Master Data Service at 1.0.0+, Registry at 4.0.0). The 1.1.0 in the release tracker appears to be a platform-level release number aggregating multiple module versions, but the exact mapping from platform version to module versions is not documented in the ingested sources.

**Integration tests against live services, not mocks.** The ID Generator, Audit Manager (e2e layer), and AWE (with a real HTTP client, even if in-memory SQLite) all test against a running instance rather than mocked dependencies. This is documented as a deliberate choice in the ID Generator testing source — the test suite was burned by mock/real divergence in a prior approach.

**Gap:** The exact mechanism that synchronises Docker image tags with Helm chart versions (whether CI scripts enforce a strict match, or whether they can diverge) is not explicitly documented in the ingested sources. The branch-equals-version convention is clearly visible; the tag-sync mechanism is inferred from the convention rather than observed directly.

## Related concepts

- [[concept-openg2p-deployment]]
- [[concept-openg2p-platform]]
- [[concept-openg2p-stack]]
