---
title: G2P Bridge API Reference
type: source
slug: source-gitbook-g2p-bridge-development-api-reference
sources:
  - gitbook/g2p-bridge/development/api-reference.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - api
  - partner-api
  - bank-api
  - authentication
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: bcde5e243c7b47ba54ae1697ecde18fc85d8a2d60a1e7a07525797676abd8ca6
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/development/api-reference
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/api-reference.md`, part of the G2P Bridge developer documentation.

## Summary

This page is a minimal pointer document directing developers to the G2P Bridge API references hosted on Stoplight. Two APIs are documented externally: the G2P Bridge Partner API and an Example Bank API for cash transfers. It also records a breaking change introduced in v1.0.0: the source was consolidated into a single `g2p-bridge` repository, Docker images adopted the `openg2p-bridge-*` prefix, and the Partner API now enforces detached-JWS partner signatures by default.

## Key claims

- The G2P Bridge Partner API reference is hosted on Stoplight at `openg2p.stoplight.io/docs/openg2p-g2p-bridge-api`.
- An Example Bank API reference for cash transfers is also hosted on Stoplight at `openg2p.stoplight.io/docs/g2p-bridge-example-bank-api`.
- From v1.0.0 onwards, the G2P Bridge source is consolidated into a single `g2p-bridge` repository (previously split across multiple repos).
- Docker images from v1.0.0 use the `openg2p-bridge-*` naming prefix.
- The Partner API enforces detached-JWS partner signature authentication by default from v1.0.0; this is a security enforcement change, not optional configuration.

## Terminology introduced

- **G2P Bridge Partner API** — the API surface exposed to disbursement partners integrating with G2P Bridge.
- **Example Bank API** — a reference bank API implementation for cash transfer testing/integration.
- **Detached-JWS** — the authentication scheme enforced by default on the Partner API from v1.0.0; a JSON Web Signature where the payload is detached (not embedded in the token).
- **`openg2p-bridge-*` prefix** — the Docker image naming convention adopted from v1.0.0 following repository consolidation.

## Cross-references

- G2P Bridge Partner API (design specifications, authentication section)
- G2P Bridge product documentation
- Stoplight API documentation platform

## Notes for synthesis

- The page is intentionally sparse — it is a pointer page, not a specification. The canonical API specs live on Stoplight, not in the GitBook source.
- The v1.0.0 consolidation note implies a prior multi-repo layout; entity pages for G2P Bridge should reflect the current single-repo structure.
- The detached-JWS enforcement is a significant security default — entity or concept pages covering G2P Bridge authentication should surface this as a non-obvious constraint, not just a config option.
