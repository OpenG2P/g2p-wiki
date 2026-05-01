---
title: Event Publishing and WebSub Integration
type: source
slug: >-
  source-gitbook-products-registry-registry-features-event-publishing-and-websub-integrat
sources:
  - >-
    gitbook/products/registry/registry/features/event-publishing-and-websub-integration.md
related: []
tags:
  - registry
  - websub
  - event-publishing
  - interoperability
  - messaging
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 578d256f5f7d905f9bea9ec7fbdac32c7c58ab0d0fa71808754fa54663da172f
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/event-publishing-and-websub-integration.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry includes a WebSub-compatible event publishing mechanism that generates and publishes notifications to subscribers whenever registry state changes. Subscribers register interest in specific registry or event types, and the system routes relevant notifications to them. Outgoing messages are produced using a template-driven mapping engine based on Jinja templates stored as metadata configurations, which converts internal registry records into standardized payload structures. The registry can publish the same event across multiple topic namespaces to support different payload formats, enabling compatibility with diverse external consumers and interoperability specifications.

## Key claims

- The Base Registry supports event publishing via a WebSub-compatible mechanism.
- Notifications are sent to subscribers who have registered interest in a specific registry type or event type.
- Topics can be aligned with interoperability standards so external systems receive updates in standardized payload formats.
- Message transformation is template-driven, using Jinja templates stored as metadata configurations.
- The same registry event can be published in multiple formats using separate topic namespaces.

## Terminology introduced

- **WebSub** — a web-standard publish-subscribe protocol used by the Base Registry for event distribution.
- **Topic namespace** — a logical channel used to route events to subscribers; separate namespaces allow the same event to be published in different payload formats.
- **Jinja templates** — template files stored as metadata configurations used by the registry engine to transform internal records into standard payload structures.

## Cross-references

- Base Registry (the component implementing this feature)
- WebSub (external interoperability protocol)
- OpenG2P interoperability specifications (the standards that define the payload structures)

## Notes for synthesis

The source is brief and does not specify which interoperability standards are targeted (e.g., G2P Connect, OpenID4VCI, or others). The mechanism for subscriber registration is not described. No information is given about failure handling, retry logic, or delivery guarantees for published events.
