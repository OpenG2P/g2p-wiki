---
title: SPAR Versions
type: source
slug: source-gitbook-spar-versions
sources:
  - gitbook/spar/versions.md
related: []
tags:
  - spar
  - versioning
  - helm
  - docker
  - deployment
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: bfe7d991d617882d301ef834779f7d4550ad52e0ba5d8e188bdb731bf57d9eff
source_urls:
  - 'https://docs.openg2p.org/latest/spar/versions'
---
## Origin

GitBook page at `gitbook/spar/versions.md`, documenting SPAR's versioning scheme, publishing pipeline, historical Helm chart and Docker image versions, and the migration from GitHub+Docker Hub to GitLab.

## Summary

SPAR is now built and published entirely on GitLab using OpenG2P's shared Helm and Docker packaging pipeline, producing immutable versions (`0.0.0-develop.<n>` on develop, `N.N.N` on release). Helm charts go to the shared OpenG2P Helm registry; Docker images live in the SPAR repo's own container registry under `openg2p/openg2p-spar/` with two runtime images: `mapper-partner-api` and `bene-portal-api`. The authoritative, always-current changelog lives at the generated page linked from the doc — the historical tables in the doc cover only pre-GitLab builds. Two Helm charts exist: the current `openg2p-spar` (Rancher: "OpenG2P SPAR") and the legacy `spar` chart — they are incompatible and the legacy chart must not be used for new installs.

## Key claims

- Current versioning and changelog are generated on every build at `https://openg2p.github.io/versions/spar-spar/CHANGELOG.html`; the GitBook page's historical tables are read-only records of pre-GitLab builds.
- Version scheme: `0.0.0-develop.<commit-ordinal>` on `develop`; frozen `N.N.N` on release; versions are never rebuilt or overwritten.
- Helm charts are published to the shared OpenG2P Helm registry; Docker images live in SPAR's own container registry.
- Two Docker runtime images: `openg2p-spar-mapper-partner-api` and `openg2p-spar-bene-portal-api`.
- The `develop` build (`0.0.0-develop.26`, 01-Jul-2026) replaces MOSIP Keymanager-based partner signature verification with verification via the Partner Manager (PM) service (`openg2p-fastapi-common` `PartnerMgmtKeyStore`); partner signature verification is ON by default.
- The `1.0.0` stable release (27-Jun-2026) used MOSIP Keymanager for signature verification and added Keycloak client provisioning via the `keycloak-init` subchart; this is superseded by in-process local verification in `develop`.
- The legacy `spar` chart (`2.0.0`, Apr-2026) introduced `bene-portal-api` (replacing `self-service-api`) and `mapper-partner-api` (replacing `mapper-api`), aligned DFSP models to BANK/BRANCH/WALLET-PROVIDER, and moved to `openg2p-fastapi-common` common headers.
- The `openg2p-spar` and `spar` charts both use `openg2p-spar-*` Docker images but are **not compatible** — chart name is the distinguishing factor.
- The full Helm and Docker versioning strategy is documented once, shared across all OpenG2P repos, at `https://docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci`.

## Terminology introduced

- **`openg2p-spar`** — current, consolidated Helm chart for SPAR (Rancher label: "OpenG2P SPAR"); replaces the legacy `spar` chart.
- **`spar`** — legacy Helm chart name, pre-consolidation; incompatible with `openg2p-spar`.
- **`mapper-partner-api`** — current SPAR runtime image handling partner-facing mapper operations (formerly `mapper-api`).
- **`bene-portal-api`** — current SPAR runtime image handling beneficiary portal operations (formerly `self-service-api`).
- **Partner Manager (PM) service** — external service from which SPAR fetches partner public keys for signature verification in the `develop` build, replacing MOSIP Keymanager.
- **`PartnerMgmtKeyStore`** — `openg2p-fastapi-common` class used in `develop` for partner key lookup via the PM service.
- **`0.0.0-develop.<n>`** — rolling develop build version; `<n>` is the commit ordinal on the `develop` branch.

## Cross-references

- SPAR mapper partner API
- SPAR beneficiary portal API
- Partner Manager service
- MOSIP Keymanager
- Keycloak (auth, `keycloak-init` subchart)
- OpenG2P shared Helm registry
- G2P Bridge (referenced as a consumer of SPAR in the develop-build notes)
- OpenG2P Helm and Docker Versioning Strategy and CI (shared cross-repo doc)

## Notes for synthesis

- The `develop` build's shift from MOSIP Keymanager to Partner Manager for signature verification is a significant architectural change that entity pages for SPAR should reflect; the `1.0.0` description of Keymanager-based verification is now superseded.
- The legacy `spar` chart versions (`1.0.0`, `1.1.0`, `2.0.0`) contain minimal detail in the historical table — `1.1.0` has no content at all; synthesis should flag these as sparse.
- The `2.0.0` legacy chart renamed both runtime services (self-service→bene-portal, mapper→mapper-partner); synthesis passes referencing old service names should treat them as aliases.
- The GitBook page explicitly defers to the generated changelog for current versions — any entity page should point there rather than repeating version numbers that will rot.
