---
title: Portal APIs — Security Architecture
type: source
slug: source-gitbook-platform-architecture-security-architecture-portal-apis
sources:
  - gitbook/platform/architecture/security-architecture/portal-apis.md
related: []
tags:
  - security
  - authentication
  - portal
  - staff-portal
  - agent-portal
  - beneficiary-portal
  - api
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: low
source_hash: 7c1ece9d638a116d75a1d402fd8cdee02d102afcdad78f82e43a524826c13967
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/architecture/security-architecture/portal-apis
---
## Origin

GitBook page at `gitbook/platform/architecture/security-architecture/portal-apis.md`, under the Platform → Architecture → Security Architecture section.

## Summary

This source covers the security design for three OpenG2P portal APIs: Staff Portal API, Agent Portal API, and Beneficiary Portal API. The page is almost entirely visual — it presents three diagrams depicting user authentication at a high level, the authentication flow, and the flow after token issuance. No prose description accompanies the diagrams, so the substantive content is embedded in images that are not readable as text.

## Key claims

- A high-level authentication design (HLD) applies across all three portal APIs.
- Authentication flows in two phases: a first flow (pre-token issuance) and a second flow (post-token issuance).
- The three portals covered are Staff Portal, Agent Portal, and Beneficiary Portal.

## Terminology introduced

- **Staff Portal API** — portal API serving staff users.
- **Agent Portal API** — portal API serving agent users.
- **Bene Portal API** — shorthand for Beneficiary Portal API, serving beneficiary users.

## Cross-references

- Staff Portal
- Agent Portal
- Beneficiary Portal
- OpenG2P platform security architecture

## Notes for synthesis

The page body is three image references with no prose. All substantive authentication design detail is locked inside the image files (`User-Auth-HLD (1).jpg`, `User-Auth-Flow-1 (1).jpg`, `User-Auth-Flow-2 (1).jpg`), which are not available as text. Confidence is `low` because no claims can be extracted beyond the page title and diagram captions. Any entity or concept page on portal authentication security should treat this source as incomplete and seek a complementary source with textual content.
