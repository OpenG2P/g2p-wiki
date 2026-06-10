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
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: 578d256f5f7d905f9bea9ec7fbdac32c7c58ab0d0fa71808754fa54663da172f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/event-publishing-and-websub-integration
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/event-publishing-and-websub-integration.md`, part of the OpenG2P Registry product documentation under Features.

## Summary

The Base Registry supports event publishing via a WebSub-compatible mechanism that fires notifications to subscribers whenever a registry record changes state. Topics can be aligned with interoperability standards so that external systems receive updates in standardised payload formats. Outgoing messages are produced by a template-driven mapping engine using Jinja templates stored as metadata configurations, which convert internal registry records into standard payload structures. Multiple topic namespaces allow the same event to be published simultaneously in different formats, enabling compatibility with heterogeneous consumers.

## Key claims

- The Base Registry includes a built-in WebSub-compatible event publishing mechanism.
- Notifications are triggered by registry state changes and delivered to registered subscribers.
- Topics can be aligned with interoperability standards to enable standardised payloads.
- Outgoing message transformation is template-driven, using Jinja templates stored as metadata configurations.
- The same registry event can be published in multiple formats by using separate topic namespaces.

## Terminology introduced

- **WebSub** — a W3C protocol for hub-based publish/subscribe used here for registry change notifications.
- **Topic namespace** — a logical channel under which events are published; separate namespaces allow divergent payload formats for the same underlying event.
- **Jinja templates (as metadata configurations)** — template files stored as registry metadata used to map internal records to outgoing standard payload structures.

## Cross-references

- Base Registry (the component that owns event publishing)
- Registry engine (executes the Jinja template transformations)
- WebSub hub (external or embedded; receives and fans out notifications)
- Interoperability standards / DCI (implied consumers of standardised topic payloads)

## Notes for synthesis

- The source does not name the specific interoperability standards the topics can be aligned with; the DCI sync-search protocol seen elsewhere in the registry documentation is a likely candidate but is not confirmed here.
- It is not stated whether the WebSub hub is embedded within the registry service or is an external dependency — this gap is worth flagging for the entity synthesis pass.
- No mention of retry behaviour, delivery guarantees, or subscription management mechanics; the source is high-level feature documentation only.
