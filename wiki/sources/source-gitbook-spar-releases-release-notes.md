---
title: SPAR Release Notes 1.0.0
type: source
slug: source-gitbook-spar-releases-release-notes
sources:
  - gitbook/spar/releases/release-notes.md
related:
  - entity-openg2p-deployment
  - entity-spar
tags:
  - spar
  - release-notes
  - id-account-mapper
  - g2pconnect
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: dde33e22fdd0f7b13251cc178898efe82056bab71ad8bd57a82df4b53bc33d38
source_urls:
  - https://docs.openg2p.org/products/spar/releases/release-notes
---
## Origin

GitBook page at `gitbook/spar/releases/release-notes.md`, documenting the SPAR 1.0.0 release shipped on 3rd May 2024.

## Summary

SPAR 1.0.0 is the first production release of OpenG2P's ID Account Mapper, aligned with the CDPI DPI building-block specification. The release ships three components: `openg2p-spar-mapper-api` (G2PConnect-compliant link/unlink/update/resolve REST APIs for partner systems), `openg2p-spar-self-service-api` (same operations from a beneficiary-facing perspective, with OIDC/OAuth2.0 login integration and static persistence for banks and wallet providers), and `openg2p-spar-self-service-ui` (a browser UI for beneficiaries to query and maintain their ID-to-financial-address mapping). Corresponding Helm charts, deployment scripts, Docker images, and test repositories are tagged at v1.0.0. Two known gaps are called out: load/performance testing is deferred to 1.1.0, and the mapper API lacks JWS-token-based authorization for partner systems (self-service APIs are secured but mapper APIs are not yet).

## Key claims

- SPAR 1.0.0 implements the ID Account Mapper DPI building block as defined by CDPI.
- The system has three separately released components: `openg2p-spar-mapper-api`, `openg2p-spar-self-service-api` (also referred to as `openg2p-spar-self-service`), and `openg2p-spar-self-service-ui`.
- Mapper API exposes link, unlink, update, and resolve operations per G2PConnect specifications.
- Self-service API integrates with the mapper API via G2PConnect APIs and with OIDC/OAuth2.0 login providers (e.g., E-Signet, Keycloak) using a Functional or Foundational National ID.
- Self-service UI supports Financial Address construction using Bank Codes, Branch Codes, and Wallet Service Provider Codes.
- A fourth repo, `openg2p-spar-deployment`, carries Helm charts and deployment scripts.
- The mapper APIs (`openg2p-spar-mapper-api`) are not yet secured with JWS token authorization; only the self-service APIs carry Auth token security at this release.
- Load testing and performance benchmarks are explicitly deferred to Release 1.1.0.

## Terminology introduced

- **ID Account Mapper** — a DPI building block that maps beneficiary IDs to Financial Addresses; SPAR is OpenG2P's implementation.
- **Financial Address** — an abstraction over bank accounts and mobile wallets, constructed from Bank Codes, Branch Codes, and Wallet Service Provider Codes.
- **G2PConnect** — the specification governing the link/unlink/update/resolve API shape used by the mapper API.
- **Self Service** — a SPAR module allowing beneficiaries to directly manage their own ID-to-Financial-Address mapping via a UI and OIDC login.
- **JWS Token** — JSON Web Signature token; the planned authorization mechanism for partner systems calling the mapper API (not implemented in 1.0.0).

## Cross-references

- CDPI DPI building blocks (external — CDPI literature)
- G2PConnect specifications (external — governs mapper API shape)
- E-Signet and Keycloak (OIDC/OAuth2.0 login providers integrated with self-service)
- openg2p-spar-mapper-api, openg2p-spar-self-service, openg2p-spar-self-service-ui, openg2p-spar-deployment, openg2p-spar-mapper-test, openg2p-spar-self-service-test (GitHub repositories)
- SPAR deployment guide (internal GitBook reference)

## Notes for synthesis

- The security gap in mapper APIs (no JWS authorization for partners) is a known, acknowledged limitation as of 1.0.0 — entity pages for SPAR should flag this and check whether 1.1.0 or later resolved it.
- The source uses "openg2p-spar-self-service" as the GitHub repo name but "openg2p-spar-self-service-api" as the Docker image name — synthesis should confirm the canonical repo name to avoid ambiguity.
- No mention of a 1.1.0 release in this document; whether that release shipped and what it resolved is an open question.
- Scale/performance characteristics are entirely absent from this release; any entity page asserting throughput figures for SPAR would need a different source.

## Links in the source

- [OpenG2P/openg2p-spar-mapper-api/releases/tag/v1.0.0](https://github.com/OpenG2P/openg2p-spar-mapper-api/releases/tag/v1.0.0)
- [OpenG2P/openg2p-spar-self-service/releases/tag/v1.0.0](https://github.com/OpenG2P/openg2p-spar-self-service/releases/tag/v1.0.0)
- [OpenG2P/openg2p-spar-self-service-ui/releases/tag/v1.0.0](https://github.com/OpenG2P/openg2p-spar-self-service-ui/releases/tag/v1.0.0)
- [OpenG2P/openg2p-spar-deployment/releases/tag/v1.0.0](https://github.com/OpenG2P/openg2p-spar-deployment/releases/tag/v1.0.0)
- [OpenG2P/openg2p-spar-mapper-test/releases/tag/v1.0.0](https://github.com/OpenG2P/openg2p-spar-mapper-test/releases/tag/v1.0.0)
- [OpenG2P/openg2p-spar-self-service-test/releases/tag/v1.0.0](https://github.com/OpenG2P/openg2p-spar-self-service-test/releases/tag/v1.0.0)
- [OpenG2P/openg2p-spar-deployment/tree/v1.0.0/charts](https://github.com/OpenG2P/openg2p-spar-deployment/tree/v1.0.0/charts)
- [OpenG2P/openg2p-spar-deployment/tree/v1.0.0/deployment](https://github.com/OpenG2P/openg2p-spar-deployment/tree/v1.0.0/deployment)
