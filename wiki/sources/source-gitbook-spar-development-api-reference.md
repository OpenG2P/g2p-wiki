---
title: 'SPAR Development: API Reference'
type: source
slug: source-gitbook-spar-development-api-reference
sources:
  - gitbook/spar/development/api-reference.md
related:
  - entity-spar
tags:
  - spar
  - api
  - mapper
  - swagger
  - stoplight
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 2e98e7e1e221e58b90f128839e4ed0fd1dc4a0611b48dfdb0f31fbbf5b23c7f0
source_urls:
  - https://docs.openg2p.org/products/spar/development/api-reference
---
## Origin

GitBook page at `gitbook/spar/development/api-reference.md`, part of the SPAR Development section.

## Summary

This page points developers to the SPAR Mapper API reference hosted on Stoplight and notes that live Swagger UI is available at the `/docs` path of each running SPAR service. Two services are called out: the SPAR Mapper Partner API and the SPAR Beneficiary Portal API. No inline API definitions are provided — the page is entirely a set of pointers.

## Key claims

- The canonical SPAR Mapper API reference is published on Stoplight at the OpenG2P SPAR Mapper documentation page.
- Each running SPAR service exposes a live Swagger UI at its `/docs` path.
- The SPAR Mapper Partner API Swagger UI is accessible at `https://<spar-hostname>/api/mapper/docs`.
- The SPAR Beneficiary Portal API Swagger UI is accessible at `https://<bene-portal-hostname>/api/bene-portal/docs`.
- There are at least two distinct SPAR service APIs: the Mapper Partner API and the Beneficiary Portal API, each with its own hostname.

## Terminology introduced

- **SPAR Mapper** — the core SPAR service exposing the account mapper API to partners.
- **SPAR Beneficiary Portal API** — a separate SPAR service API used by the beneficiary-facing portal.
- **Mapper Partner API** — the partner-facing surface of the SPAR Mapper service.

## Cross-references

- OpenG2P SPAR Mapper (Stoplight-hosted API reference)
- SPAR Beneficiary Portal

## Notes for synthesis

The source is purely a pointer page with no inline API detail. The Stoplight URL is the authoritative spec location for the SPAR Mapper API. Entity synthesis for SPAR should cite Stoplight as the canonical spec source rather than enumerating endpoints. The two distinct service hostnames (`<spar-hostname>` and `<bene-portal-hostname>`) confirm that SPAR Mapper and the Beneficiary Portal run as separate deployable services.
