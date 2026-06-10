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
  - releases
  - staff-portal
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 58ba0a24d6e938cd6798ad19d3a9cff3f9de5ae55022910606159382cf7bb8b9
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/identity-and-access-management/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/versions.md`, part of the OpenG2P platform documentation for the IAM service.

## Summary

This page is a version table for the IAM service Helm chart and its associated runtime components. It records the single released version (Helm 1.0.0, released 17 April 2026) of the IAM service deployment, linking to the GitHub tag and Docker Hub image. The IAM Staff Portal API serves as a gateway for staff login via the Staff Portal and interfaces with identity providers for token issuance and validation.

## Key claims

- Helm chart version 1.0.0 was released on 17 April 2026.
- The runtime component is `iam-staff-portal-api:v1.0.1` (Docker image SHA `sha256-47a7dff1ba5c12f214c920d22b89f1901a141e714995db4aa46fe38f3d927059`).
- The IAM Staff Portal API is described as a gateway for staff login using the Staff Portal.
- It interfaces with identity providers (ID Providers) for token issuance and validation.
- Version 1.0.0 includes bug fixes from QA alongside the initial feature set.
- The Helm chart source is hosted at `github.com/OpenG2P/openg2p-iam-service-deployment` under tag `1.0.0`.

## Terminology introduced

- **IAM Staff Portal API** — the runtime component of the IAM service that acts as a login gateway for the Staff Portal, mediating between the portal and external ID Providers.
- **IAM Runtime Versions** — column in the version table denoting the Docker image tags deployed by a given Helm chart version.

## Cross-references

- OpenG2P IAM service deployment (Helm chart repository: `openg2p-iam-service-deployment`)
- Staff Portal (the consumer of the IAM Staff Portal API)
- Identity Providers (external systems interfaced for token issuance and validation)

## Notes for synthesis

- Only one version (1.0.0 / v1.0.1) is recorded; this page will need updating as the IAM service matures.
- The table does not specify which identity providers are supported — that detail belongs in the IAM entity or concept page and should be sourced from other documentation.
