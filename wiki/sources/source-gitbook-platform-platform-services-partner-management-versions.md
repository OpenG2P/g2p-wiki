---
title: 'Partner Management: Versions'
type: source
slug: source-gitbook-platform-platform-services-partner-management-versions
sources:
  - gitbook/platform/platform-services/partner-management/versions.md
related:
  - entity-g2p-bridge
  - entity-partner-management
tags:
  - partner-management
  - versioning
  - releases
  - helm
  - docker
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: f6febcd41136fe707129f5073f35a76a1d6c35071f2adf580b6ab04badf604f9
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/versions.md` — the version history for the OpenG2P Partner Management service.

## Summary

The Partner Management service is a single repository (`OpenG2P/partner-management`) that co-locates source code, Docker images, and the Helm chart. As of July 2026 only a `develop` pre-release exists (`0.0.0-develop.N`), with three runtime images: `partner-management-staff-portal-api`, `partner-management-partner-api`, and `partner-management-staff-portal-ui`. Tagged semantic-version releases are anticipated but none have been cut yet. The service is described as a shared platform service consumed by all OpenG2P modules, which fetch partner public keys from the single `partner-api` and use the single staff portal for partner onboarding and key rotation.

## Key claims

- All Partner Management artefacts (source, Docker images, Helm chart) live in one repository: `github.com/OpenG2P/partner-management`.
- The `develop` branch carries Helm chart version `0.0.0-develop.<run-number>`; Docker images on that branch are tagged with the branch name.
- Tagged releases will carry semantic versions on both the git tag and published artefacts.
- As of 03-Jul-2026 there is only one version row: `0.0.0-develop.N`, marked "Initial version. WIP."
- The three runtime components are `partner-management-staff-portal-api`, `partner-management-partner-api`, and `partner-management-staff-portal-ui`.
- Partner Management is a single shared platform service: all OpenG2P modules (e.g. g2p-bridge, consent-manager) fetch partner public keys from the one `partner-api`.
- Admins onboard partners and rotate keys through the single staff portal.

## Terminology introduced

- **partner-api** — the shared API endpoint from which all OpenG2P modules fetch partner public keys.
- **staff-portal** — the admin interface for onboarding partners and rotating keys.
- `0.0.0-develop.N` — the Helm chart versioning convention for in-progress develop-branch builds, where `N` is the CI run number.

## Cross-references

- Partner Management repository (`OpenG2P/partner-management`)
- Technical Architecture page for Partner Management (referenced as `technical-architecture.md`)
- g2p-bridge (referenced as a consumer of partner-api)
- Consent Manager (referenced as a consumer of partner-api)

## Notes for synthesis

- The service is explicitly still WIP with no stable release; entity pages should note this is pre-release as of July 2026.
- The "single shared service" framing is architecturally significant — partner key management is not replicated per-module but centralised. Worth capturing in an entity page for Partner Management.
- The Technical Architecture page (`technical-architecture.md`) is the canonical source for component breakdown and should be ingested alongside this page.
