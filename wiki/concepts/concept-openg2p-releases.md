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
  - raw/repos/audit-manager/README.md
  - raw/repos/audit-manager/docs/openapi.json
  - raw/repos/awe/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-openg2p-security
  - entity-farmer-registry
  - entity-disability-registry
tags:
  - releases
  - versioning
  - testing
  - quality-gates
  - semver
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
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
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/docs/openapi.json
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P uses Semantic Versioning for Helm chart and Docker image releases. Domain-specific registry modules (Farmer, Disability, Agents, Crop Sown) maintain a lockstep constraint between their domain image version, the platform (`openg2p-registry`) subchart version, and their Docker base image — enforced by a CI test that fails the build on any divergence. Quality gates for each release include manual test-case spreadsheets (the primary QA artifact visible in available sources), regression suites for G2P Bridge, and penetration testing for major components. Release notes are published as GitBook pages for G2P Bridge and as QA spreadsheets for other modules.

## Where it appears

**Lockstep versioning (registry modules):**
- [[entity-farmer-registry]] — farmer extension images built `FROM openg2p/openg2p-registry-*`; wrapper Helm chart pins the same `openg2p-registry` platform chart version as a dependency. CI enforces this with `test/test_rp_pin_lockstep.py` — the build fails if the chart version and Dockerfile `ARG RP_VERSION` diverge. Silent drift is structurally impossible.
- [[entity-disability-registry]] — same lockstep enforcement (`test/test_rp_pin_lockstep.py`); platform pin is hardcoded in `Chart.yaml`, not CI-rewritten.
- [[entity-agents-registry]] — Helm chart pinned to `openg2p-registry` version `1.3.3-rc.932` at the ingested commit, showing pre-release (`rc`) versions of the platform chart are used in domain registries during active development.

**G2P Bridge version catalogue:**
- [[source-gitbook-g2p-bridge-versions]] — catalogues every released Helm chart version with matching Docker image tags. Documents a critical naming distinction: current chart is `openg2p-bridge`; the legacy incompatible chart is `openg2p-g2p-bridge`. Formal versioned releases began with `openg2p-bridge-1.0.0`.

**AWE policy version pinning (data-layer):**
- [[entity-awe]] — approval requests are pinned to the exact policy version active at submission time. Policy authors can publish a new version while in-flight requests continue against the old rules. This is a data-layer correctness guarantee important when approval rules change mid-batch.

**Version endpoint:**
- [[entity-audit-manager]] — `/version` endpoint returns commit SHA and build timestamp baked into the image at build time. This pattern (version introspection at `/version`) appears consistently across FastAPI services for confirming which image is deployed.

**QA test-case spreadsheets:**
- [[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]] — Registry v4.0.0 test results (Staff Portal module); aggregate test case counts, pass/fail/pending.
- [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]] — OpenG2P 1.1.0 release test results tracker: seven modules (Registry, MTS Connectors, Program Management, Self Service Portal, and others), test case counts, story IDs linked.
- SPAR functional test cases: [[source-gdrive-sheet-1iw33x00sefw1eij5mcb9w0ran627fwv5ejmrv6mwo2u]] (48 test scenarios AM_001–AM_048 covering link/resolve/update/unlink), [[source-gdrive-sheet-1j0yzkklpoxuvdimnyt43jxrxujwtb2x4ltswoknhfta]] (92 test scenarios).
- [[source-gdrive-sheet-1luiej9-uogewrr5ozs-dwr44jaykmn5awenz55wrpgq]] — SPAR Portal UI test cases; manual execution, March 2024.
- [[source-gdrive-sheet-1tx9vzp2n2xqempljkzshaykeh9zda5zuc6snbzxv1s8]] — SPAR test execution summary: errors raised, fixed/retested/closed, carried to backlog.
- [[source-gdrive-sheet-1oriwbf6yymgknvsvtelgucdgacaruri-uepocgovfde]] — SPAR G2P Connect self-service API test cases (25 scenarios across 5 endpoint groups).

**Performance testing:**
- [[source-gdrive-sheet-14ahrtx-bht44ulzwgex3ewj3we9evrx4ltcvwezby-w]] — SPAR Mapper performance benchmark: 1/2/4 pods × fixed single PostgreSQL.
- [[source-gdrive-sheet-1obbcjhrd7clkqm5uptc-5lqfzabgin0o3w-tmijmzig]] — SPAR Mapper Resolve API performance: records per request (1,000–20,000) × concurrent users.

**G2P Bridge regression testing:**
- [[source-gitbook-g2p-bridge-development-testing-readme]] — four testing layers: unit (white-box, CI-every-commit), regression sanity suite (black-box, deployed), Postman API walkthrough, and performance.
- [[source-gitbook-g2p-bridge-development-testing-regression-sanity-suite]] — Python pytest black-box suite; L0 smoke, L1 contract, L2 end-to-end (cash flow + business-rule negatives + MT940 reconciliation). Runs against a live deployed Bridge instance.

**Security gates:**
- [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]] — GHSC penetration test + retest for four components (PBMS, Social Registry, SPAR, G2P Bridge API); concluded June 2025. See [[concept-openg2p-security]].

## Variants and decisions

**Helm chart vs. Docker image tag relationship**: For domain registries, the Helm chart version and Docker image tag are kept in lockstep by CI. For standalone services (Audit Manager, AWE), the chart `values.yaml` pins the image tag explicitly (typical pattern: `image.tag: <semver>` matching the chart version).

**rc (release candidate) tags**: The Agents Registry chart pins `openg2p-registry` at `1.3.3-rc.932`, indicating the platform subchart has a frequent pre-release cadence. Domain registries can track `rc` versions during development; production deployments should pin stable releases.

**Gap — platform-wide release versioning**: Whether OpenG2P has platform-level version numbers (i.e., a single `1.1.0` that encompasses all modules simultaneously) or purely per-module versions is not fully resolved by the available sources. The `1.1.0` release tracker suggests platform-level releases exist, but scope across modules is unclear. The G2P Bridge, Registry Platform, SPAR, and PBMS all appear to version independently.

**Gap — CHANGELOG files**: CHANGELOG files were listed as ingested structural files in several repos, but their content was not available in the entity pages for this synthesis. The G2P Bridge GitBook page is the most detailed public version catalogue observed.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-security]]
