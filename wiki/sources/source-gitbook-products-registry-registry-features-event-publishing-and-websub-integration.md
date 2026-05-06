---
title: Event Publishing and WebSub Integration
type: source
slug: >-
  source-gitbook-products-registry-registry-features-event-publishing-and-websub-integration
sources:
  - >-
    gitbook/products/registry/registry/features/event-publishing-and-websub-integration.md
related: []
tags:
  - registry
  - websub
  - event-publishing
  - interoperability
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 578d256f5f7d905f9bea9ec7fbdac32c7c58ab0d0fa71808754fa54663da172f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/event-publishing-and-websub-integration
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/event-publishing-and-websub-integration.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry includes an event-publishing mechanism that is compatible with the WebSub standard. When a registry record changes state, a notification is generated and dispatched to subscribers who have expressed interest in that registry or event type. Topics can be aligned with interoperability standards so external systems receive updates in recognised payload formats. Outgoing messages are produced by a template-driven mapping engine — specifically Jinja templates stored as metadata configurations — that converts internal registry records into standard payload structures. Multiple topic namespaces allow the same registry event to be published in several formats simultaneously, enabling compatibility with diverse consumers.

## Key claims

- The Base Registry publishes state-change notifications using a WebSub-compatible mechanism.
- Subscribers register interest by registry type or event type; matching notifications are delivered to them.
- Topics can be aligned with interoperability standards to deliver standardised payload formats to external systems.
- Outgoing message transformation is driven by Jinja templates stored as metadata configurations.
- A single registry event can be published in multiple formats by using separate topic namespaces.

## Terminology introduced

- **WebSub** — a web standard for publish-subscribe communication over HTTP, used here as the event-notification mechanism for registry state changes.
- **Topic namespace** — a named publication channel used to segregate events by format or consumer type.
- **Jinja templates (for event payloads)** — metadata-stored templates that map internal registry records to standardised output structures for outgoing notifications.

## Cross-references

- Base Registry — the module that owns and triggers event publishing.
- Registry interoperability specifications — the external standards that define the payload structures into which registry records are transformed.

## Notes for synthesis

The source is brief and does not name which specific interoperability specifications are supported, nor does it describe how subscribers register (e.g., HTTP callback, hub URL). The claim that Jinja templates are "stored as metadata configurations" implies a configuration-driven, runtime-updateable transformation pipeline — worth cross-referencing with the registry design and change-management sources to confirm whether those templates are managed through the same metadata/configuration UI as other registry settings.
