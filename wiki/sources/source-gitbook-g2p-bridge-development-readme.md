---
title: G2P Bridge Developer Zone README
type: source
slug: source-gitbook-g2p-bridge-development-readme
sources:
  - gitbook/g2p-bridge/development/README.md
related:
  - concept-openg2p-stack
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - developer
  - testing
  - api
  - setup
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 364dcb8d3371dfbddbc67203a2b0abb68e5107e15743bc2c8d64d6852fdc2aa7
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/development'
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/README.md` — the top-level index for the G2P Bridge Developer Zone.

## Summary

This page is a navigation index for developers building on, extending, or running the G2P Bridge locally. It links to four sub-sections: a Sanity Suite and API Walkthrough for testing, a developer install guide for running the Bridge and Example Bank from source on Linux, an API Reference covering the Partner and Example Bank specs, and a Technology Stack page listing languages, frameworks, and infrastructure. It also points outward to the internal design specifications and an extensions guide for building custom connectors and resolvers.

## Key claims

- The regression test suite is called the **Sanity Suite** and covers in-cluster smoke tests and end-to-end tests.
- An **API Walkthrough** is available via Postman.
- A developer install path exists for running the Bridge and the Example Bank from source on Linux.
- API Reference covers both the Partner API and the Example Bank API specs.
- A Technology Stack page documents the languages, frameworks, and infrastructure used.
- Custom connectors and resolvers can be built via an Extensions guide located under `products/g2p-bridge/tech-guides/`.
- Internal design specifications are located under `products/g2p-bridge/design-specifications/`.

## Terminology introduced

- **Sanity Suite** — the regression test suite for G2P Bridge, combining in-cluster smoke tests and end-to-end tests.
- **API Walkthrough** — a Postman-based walkthrough of the G2P Bridge API.
- **Example Bank** — a reference/test bank implementation that runs alongside the Bridge in developer and test contexts.

## Cross-references

- G2P Bridge (product)
- G2P Bridge Design Specifications
- G2P Bridge Tech Guides / Extensions
- Partner API
- Example Bank API

## Notes for synthesis

This page is purely navigational with no substantive technical content of its own. The meaningful content lives in the linked sub-pages (`testing/`, `developer-install/`, `api-reference.md`, `technology-stack.md`). Synthesis passes for G2P Bridge entity or concept pages should prioritise those child pages over this index. The existence of an "Example Bank" as a distinct runnable component is notable — worth confirming whether it is a separate service or a test fixture when those child pages are ingested.
