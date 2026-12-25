---
title: APIs Serving Partner Systems
type: source
slug: >-
  source-gitbook-identity-and-access-management-product-apis-apis-serving-partner-systems
sources:
  - >-
    gitbook/identity-and-access-management/product-apis/apis-serving-partner-systems.md
related: []
tags:
  - iam
  - partner-systems
  - product-api
  - identity-and-access-management
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: low
source_hash: 9246beca7fd3a70aa4d26d8c06a6ac729aef598f86207f359f03fbf811b87c3a
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management/product-apis/apis-serving-partner-systems
---
## Origin

GitBook page at `gitbook/identity-and-access-management/product-apis/apis-serving-partner-systems.md` within the OpenG2P documentation, under the Identity and Access Management / Product APIs section.

## Summary

This source page documents the product APIs that the OpenG2P IAM system exposes to partner systems. The page consists almost entirely of a diagram (`Product-API-Design-Partner.png`) with a caption labelling it "Product APIs serving Partner Systems," with no accompanying prose. The actual API details, endpoint definitions, and integration patterns are conveyed visually in the referenced image, which is not machine-readable in this ingest.

## Key claims

- The OpenG2P IAM system has a distinct set of product APIs designed specifically for partner system consumption.
- The design is communicated primarily via a diagram rather than prose or a machine-readable spec in this document.

## Terminology introduced

- **Product APIs** — APIs exposed by the IAM module intended for consumption by partner (external or integrated) systems, as distinct from internal or admin APIs.
- **Partner Systems** — external or integrated systems that consume IAM product APIs.

## Cross-references

- Identity and Access Management (IAM) module
- Partner systems integration

## Notes for synthesis

The source contains only a diagram reference (`../../.gitbook/assets/Product-API-Design-Partner.png`) with no prose body. The image is not available for analysis in this ingest pass, so the actual API surface, endpoint names, authentication patterns, and partner integration details cannot be extracted. Confidence is set to `low` for this reason. A re-ingest that can render or describe the image, or a companion OpenAPI spec, would be needed to populate meaningful claims. Any entity page for the IAM module that relies on this source should note this gap.
