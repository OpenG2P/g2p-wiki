---
title: 'Source: Partner APIs (Security Architecture)'
type: source
slug: source-gitbook-platform-architecture-security-architecture-partner-apis
sources:
  - gitbook/platform/architecture/security-architecture/partner-apis.md
related: []
tags:
  - security
  - partner-apis
  - authentication
  - jwt
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: low
source_hash: cd7f9d0868e8985fe6a67a04ac55c4720b21b56882469f926e05655733b4e487
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/architecture/security-architecture/partner-apis
---
## Origin

GitBook page at `gitbook/platform/architecture/security-architecture/partner-apis.md`, part of the OpenG2P platform architecture / security architecture section.

## Summary

This source is almost entirely visual: it contains two architecture diagrams (as embedded images) with short captions. The first diagram covers the process for registering a Partner in the OpenG2P ecosystem; the second illustrates JWT signature validation in Partner APIs. No prose explanation accompanies the diagrams, so all substantive content is locked in the images and cannot be extracted from the markdown source.

## Key claims

- Partner APIs have a defined security design within the OpenG2P platform.
- There is a registration flow for onboarding a partner into the OpenG2P ecosystem.
- Partner API calls are authenticated via JWT signature validation.

## Terminology introduced

- **Partner API** — an API exposed by OpenG2P intended for external partner systems to interact with the platform.
- **JWT Signature validation** — the mechanism used to authenticate requests arriving on Partner APIs.

## Cross-references

- OpenG2P platform security architecture
- Partner registration flow (OpenG2P ecosystem)

## Notes for synthesis

The source contains only figure captions; both diagrams (`Partner-API-Security-L1.jpg`, `Partner-API-Security-L2.jpg`) are image assets not readable as text. Any synthesis pass attempting to describe the partner registration flow or JWT validation mechanics must source that detail elsewhere (e.g., from code, OpenAPI specs, or other docs). Confidence is set to `low` because no prose claims can be verified — only the existence of the two design concerns (registration, JWT validation) is confirmed.
