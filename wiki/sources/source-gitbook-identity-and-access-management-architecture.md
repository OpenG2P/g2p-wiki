---
title: IAM Architecture
type: source
slug: source-gitbook-identity-and-access-management-architecture
sources:
  - gitbook/identity-and-access-management/architecture.md
related: []
tags:
  - iam
  - architecture
  - identity
  - access-management
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: low
source_hash: 7e146ec6cc73e533e3b66f320703f94e308578ef3230d307362a1ece34be3dbd
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management/architecture
---
## Origin

GitBook page at `gitbook/identity-and-access-management/architecture.md` in the OpenG2P documentation repo.

## Summary

This page presents the IAM (Identity and Access Management) architecture exclusively through three diagrams: an overall IAM architecture overview, a "who writes, who reads" diagram illustrating data flow and access patterns, and a diagram covering IAM database migrations. No explanatory prose accompanies the diagrams; all content is visual and embedded as image assets.

## Key claims

- OpenG2P IAM has a defined architectural structure captured in a dedicated architecture diagram (IAM-Architecture-001).
- There is an explicit read/write separation in the IAM design, described in a "who writes, who reads" diagram (IAM-Architecture-002).
- IAM has a database migration strategy/structure, documented in a diagram (IAM-Architecture-003).

## Terminology introduced

- IAM — Identity and Access Management, the OpenG2P component governing authentication and authorisation.

## Cross-references

- IAM module / identity and access management component (OpenG2P)

## Notes for synthesis

The page contains only image embeds with no prose. The three diagrams (IAM-Architecture-001, IAM-Architecture-002, IAM-Architecture-003) are stored as GitBook assets and cannot be parsed for structured content without image analysis. Any entity or concept page for IAM must draw on other textual sources; this page alone cannot support high-confidence claims about architecture details, data flows, or migration specifics.
