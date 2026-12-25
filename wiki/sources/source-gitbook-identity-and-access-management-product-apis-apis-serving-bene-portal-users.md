---
title: APIs Serving Bene Portal Users
type: source
slug: >-
  source-gitbook-identity-and-access-management-product-apis-apis-serving-bene-portal-users
sources:
  - >-
    gitbook/identity-and-access-management/product-apis/apis-serving-bene-portal-users.md
related: []
tags:
  - iam
  - api
  - beneficiary-portal
  - identity-and-access-management
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: needs-review
source_hash: 89578f853d76aa9496da1f07d4d2f66db234a9518565865b73b7ed32e581771e
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management/product-apis/apis-serving-bene-portal-users
---
## Origin

GitBook page at `gitbook/identity-and-access-management/product-apis/apis-serving-bene-portal-users.md`, part of the Identity and Access Management / Product APIs section.

## Summary

This page documents the product APIs that serve beneficiary (Bene) portal users within OpenG2P's Identity and Access Management layer. The entire substantive content of the page is a single architecture diagram (`Product-API-Design-Bene.png`) with no accompanying prose. No endpoint paths, descriptions, or explanations are present in the source text, making it impossible to extract specific claims without viewing the image.

## Key claims

- A dedicated set of product APIs exists specifically to serve beneficiary portal users, distinct from other IAM API surfaces.
- The API design for Bene portal users is captured in a diagram titled "Product APIs serving Bene users".

## Terminology introduced

- **Bene portal** — the beneficiary-facing portal within OpenG2P; "Bene" is the shorthand used in IAM product API documentation.
- **Product APIs** — a named layer of APIs within the IAM module that sits above internal service APIs and serves specific portal personas.

## Cross-references

- Identity and Access Management (IAM) module
- Beneficiary portal
- Product API layer (IAM)

## Notes for synthesis

The source page contains only an image and no prose. The diagram `Product-API-Design-Bene.png` is the sole carrier of information and is not machine-readable from this ingest. Any entity or concept page deriving from this source should flag that the Bene-portal API surface is undocumented in text form and prompt a human to describe the diagram or link to a machine-readable spec. Confidence set to `needs-review` for this reason.
