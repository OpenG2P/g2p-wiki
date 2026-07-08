---
title: SPAR Release Notes 1.1.0
type: source
slug: source-gitbook-spar-releases-release-notes-1
sources:
  - gitbook/spar/releases/release-notes-1.md
related:
  - entity-openg2p-deployment
  - entity-spar
tags:
  - spar
  - release-notes
  - performance
  - security
  - jwt
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: low
source_hash: 3b50baa3b0a1a71370d8d990b3bc0fe61964245a99bd345c8e64e8d5b5d88f07
source_urls:
  - 'https://docs.openg2p.org/latest/spar/releases/release-notes-1'
---
## Origin

GitBook page at `gitbook/spar/releases/release-notes-1.md`, part of the SPAR module release documentation.

## Summary

This document is a work-in-progress release note for SPAR version 1.1.0, with no confirmed release date. The release focuses on two areas for the `openg2p-spar-mapper-api` microservice: performance benchmarking and a JWT-based security enhancement for partner system API access. Detailed benchmarking results are referenced externally. The release contents table (source code, Docker images, deployment, testing, documentation links) is unpopulated, and known issues are listed as WIP.

## Key claims

- SPAR 1.1.0 is a work-in-progress release with no confirmed release date at time of writing.
- Performance benchmarking and measurement was conducted for the `openg2p-spar-mapper-api` microservice; results are documented in a separate Performance Benchmarking Report.
- A JWT security layer was added to the mapper service APIs, using MOSIP Key Manager, to authenticate partner systems in the OpenG2P benefit transfer chain.
- The mapper APIs are designed to be consumed by one or more partner systems participating in the OpenG2P benefit transfer chain.

## Terminology introduced

- **openg2p-spar-mapper-api** — the mapper microservice within SPAR whose APIs are secured and benchmarked in this release.
- **MOSIP Key Manager** — the MOSIP component used to implement JWT-based API security for the mapper service.

## Cross-references

- SPAR mapper service (`openg2p-spar-mapper-api`)
- MOSIP Key Manager (external dependency for JWT security)
- SPAR Performance Benchmarking Report (referenced externally)
- SPAR Security Layer Documentation (referenced externally)
- SPAR deployment guide

## Notes for synthesis

- The release contents table is entirely empty — no source code, Docker, deployment, or documentation links are populated. This page was captured in a WIP state and should be treated as incomplete.
- Known issues section is explicitly marked WIP with no detail.
- Confidence is set to `low` due to the incomplete, work-in-progress nature of the document.
