---
title: 'Partner Management: Versions'
type: source
slug: source-gitbook-platform-platform-services-partner-management-versions
sources:
  - gitbook/platform/platform-services/partner-management/versions.md
related: []
tags:
  - partner-management
  - versioning
  - platform-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: bdcda537ee8eb492a366837ab0f91e878cffe2a20cce7a0cf4e1f946def71e8d
source_urls:
  - https://docs.openg2p.org/platform/platform-services/partner-management/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/versions.md` — the version history and release index for the OpenG2P Partner Management service.

## Summary

Partner Management ships all its artefacts — source code, Docker images, and Helm chart — from a single repository (`partner-management`). Three Docker images are produced (`partner-management-staff-portal-api`, `partner-management-partner-api`, `partner-management-staff-portal-ui`) and all carry the same version as the chart. The page points to a live changelog at `openg2p.github.io/versions/partner-management/CHANGELOG.html` and to a cross-component version index at `openg2p.github.io/versions`. It also asserts the platform-service model: Partner Management is one shared instance across all OpenG2P modules (g2p-bridge, consent-manager, and others), with every module fetching partner public keys and access policies from the single `partner-api` and admins managing onboarding, key rotation, and policy changes through the single staff-portal.

## Key claims

- All Partner Management artefacts (source, Docker images, Helm chart) live in one repository: `github.com/OpenG2P/partner-management`.
- Three Docker images are versioned together: `partner-management-staff-portal-api`, `partner-management-partner-api`, `partner-management-staff-portal-ui`.
- Versioning follows the shared Helm & Docker Versioning Strategy and CI described at `releases/helm-docker-versioning-and-ci/README.md`.
- Partner Management is a single, shared platform service — not deployed per module.
- All OpenG2P modules fetch partner public keys and access policies from the one `partner-api`.
- Admins onboard partners, rotate keys, and change policies through the one staff-portal.
- The full component breakdown is documented in the Technical Architecture page (`technical-architecture.md` sibling page).

## Terminology introduced

- **partner-api** — the single shared API endpoint from which all OpenG2P modules retrieve partner public keys and access policies.
- **staff-portal** — the single shared admin interface for partner onboarding, key rotation, and policy changes.

## Cross-references

- Partner Management repository (`github.com/OpenG2P/partner-management`)
- Helm & Docker Versioning Strategy and CI (releases section of OpenG2P documentation)
- Technical Architecture page for Partner Management (sibling gitbook page)
- g2p-bridge (module that consumes Partner Management)
- consent-manager (module that consumes Partner Management)

## Notes for synthesis

The page explicitly states Partner Management is a single shared platform service, which is architecturally significant — entity pages for modules like g2p-bridge and consent-manager should reflect that they depend on a shared Partner Management instance rather than deploying their own. The three-image, single-version model is a useful signal for the entity page's deployment shape section.

## Links in the source

- [partner-management](https://github.com/OpenG2P/partner-management)
