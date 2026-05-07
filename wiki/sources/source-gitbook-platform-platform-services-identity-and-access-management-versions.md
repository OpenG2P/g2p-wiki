---
title: IAM Service Versions
type: source
slug: >-
  source-gitbook-platform-platform-services-identity-and-access-management-versions
sources:
  - >-
    gitbook/platform/platform-services/identity-and-access-management/versions.md
related: []
tags:
  - iam
  - versioning
  - release-history
  - helm
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 58ba0a24d6e938cd6798ad19d3a9cff3f9de5ae55022910606159382cf7bb8b9
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/identity-and-access-management/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/versions.md`, part of the OpenG2P platform IAM service documentation.

## Summary

This page is a version history table for the OpenG2P IAM Service, tracking Helm chart versions alongside the corresponding IAM runtime component versions and release dates. As of the document snapshot, one release exists: Helm version 1.0.0 (released 17-Apr-2026), which bundles `iam-staff-portal-api:v1.0.1`. The release description indicates the Staff Portal API acts as a gateway for staff login, interfacing with identity providers for token issuance and validation, with bug fixes applied following QA.

## Key claims

- Helm chart version 1.0.0 is the first documented release of the IAM service deployment, released 17-Apr-2026.
- The IAM runtime component at this release is `iam-staff-portal-api:v1.0.1` (Docker image SHA: `sha256-47a7dff1ba5c12f214c920d22b89f1901a141e714995db4aa46fe38f3d927059`).
- The IAM Staff Portal API serves as the gateway for staff login via the Staff Portal.
- The Staff Portal API interfaces with external identity providers (ID Providers) for token issuance and validation.
- The 1.0.0 release includes bug fixes from a QA cycle.
- Helm charts for IAM service deployment are hosted at `github.com/OpenG2P/openg2p-iam-service-deployment`.

## Terminology introduced

- **IAM Staff Portal API** — the runtime component that mediates staff authentication between the Staff Portal and upstream identity providers.
- **ID Providers** — external identity providers integrated with the IAM Staff Portal API for token issuance and validation.

## Cross-references

- OpenG2P IAM Service (platform service)
- Staff Portal (consumer of IAM Staff Portal API)
- openg2p-iam-service-deployment (Helm deployment repository)

## Notes for synthesis

- Only one release is documented; this page will need updating as further versions are released.
- The page does not enumerate which identity providers are supported — that detail belongs in a deeper IAM entity or concept page.
- No mention of other IAM runtime components beyond `iam-staff-portal-api`, though the broader IAM section may describe additional components (e.g., for beneficiary-facing flows).
