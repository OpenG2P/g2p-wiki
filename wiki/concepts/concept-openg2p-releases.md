---
title: Release Versioning and Quality Gates
type: concept
slug: concept-openg2p-releases
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-registry-thin-overlay
  - concept-openg2p-security
tags:
  - releases
  - versioning
  - semver
  - helm
  - quality
  - testing
  - pentest
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P follows versioning conventions at three levels: **Helm chart versions** (e.g., `1.3.3-rc.932`), **Docker image tags** (pinned to match platform chart versions in domain registries), and **platform releases** (e.g., `1.1.0`, `4.0.0`) that bundle multiple modules. Release quality is validated by QA test spreadsheets, regression sanity suites, and third-party security audits. This page has **low confidence** — available source materials on precise versioning conventions are fragmented. The claims below are factual where evidenced but the full picture is not captured here.

## Where it appears

**Lockstep chart/image versioning (domain registries):**
- [[entity-farmer-registry]] uses a CI-enforced lockstep: the `FROM openg2p/openg2p-registry-*` Docker image base version and the `openg2p-registry` Helm subchart version must always match. A `test/test_rp_pin_lockstep.py` test fails the build if they diverge.
- [[entity-disability-registry]] enforces the same pattern with the same test.
- [[entity-agents-registry]] similarly pins chart and image versions together.
- The `.rc.NNN` suffix in chart versions like `1.3.3-rc.932` increments on each CI build, suggesting automated pre-release tagging before a named stable release.

**Platform release tracking:**
- OpenG2P 1.1.0 release had a QA test-execution tracker ([[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]]) covering 7 modules: Registry, MTS Connectors, Program Management, Self Service Portal, and others.
- Registry v4.0.0 had a test results spreadsheet ([[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]]) recording aggregate pass/fail counts for the Registry Staff Portal module.
- SPAR has dedicated functional test case spreadsheets (AM_001–AM_092 across four operations) ([[source-gdrive-sheet-1j0yzkklpoxuvdimnyt43jxrxujwtb2x4ltswoknhfta]]) and a performance benchmark for the Mapper resolve API ([[source-gdrive-sheet-1obbcjhrd7clkqm5uptc-5lqfzabgin0o3w-tmijmzig]]).

**G2P Bridge versioning:**
- G2P Bridge maintains an explicit version catalogue ([[source-gitbook-g2p-bridge-versions]]) distinguishing the current `openg2p-bridge` Helm chart from the legacy, incompatible `openg2p-g2p-bridge` chart. Breaking changes at this boundary are documented explicitly.

**Security audit as quality gate:**
- GHSC pentest reports served as release-quality gates for PBMS, Social Registry, SPAR, and G2P Bridge in the June 2025 cycle. See [[concept-openg2p-security]].

## Variants and decisions

- **rc.NNN pre-release convention**: Domain registry helm charts show `X.Y.Z-rc.NNN` pre-release strings. The convention implies a CI-auto-bumped pre-release tag that stabilises into a named version on explicit release. The exact release-cut procedure is not stated in available sources.
- **Chart/image co-versioning enforcement**: Domain registries enforce co-versioning via CI test at build time, not by manual convention. Silent drift is structurally prevented; deliberate drift requires editing both the Dockerfile `ARG` and the chart dependency version.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
- [[concept-registry-thin-overlay]]
- [[concept-openg2p-security]]
