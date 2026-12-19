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
  - outgestion
  - partner-search
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 80fcef2bbe74fa83e866145d7d08df10fcefbd47d3b33f629d5c8ca920233073
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/event-publishing-and-websub-integration
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/event-publishing-and-websub-integration.md`, part of the OpenG2P Registry product documentation.

## Summary

When an approved registry change is ready for external consumption, the outgestion pipeline renders it using a Jinja template and publishes it to a shared WebSub hub. Subscribers receive the rendered payload on the topic they registered for. A single change can be published in multiple external formats by configuring separate topics and templates for each shape. A second, distinct use case also uses the same WebSub hub: asynchronous partner search, which publishes search results per partner rather than register-change events. Topic registration, callback challenges, and delivery signature verification are owned by the WebSub hub, not by either registry feature.

## Key claims

- Approved registry changes are published through the shared WebSub hub after Jinja-template rendering.
- Multiple external formats of the same change are achievable by using distinct topics and templates per format.
- The outgestion pipeline is the specified path for register-change event publishing.
- Asynchronous partner search uses the same WebSub hub but publishes partner-scoped search results, not register-change events.
- Subscription mechanics (topic registration, callback challenge, delivery signatures) are responsibilities of the WebSub hub, not of the registry features.

## Terminology introduced

- **WebSub hub** — the shared publish-subscribe infrastructure used by both registry outgestion and asynchronous partner search to deliver events to subscribers.
- **outgestion pipeline** — the registry component responsible for rendering and publishing approved register changes to external consumers.
- **Jinja template** — the rendering mechanism applied to a registry change before it is published to a WebSub topic, controlling the external payload shape.
- **topic** — a WebSub channel identifier; a subscriber joins a topic to receive its published payloads.

## Cross-references

- WebSub platform service (shared hub)
- Outgestion Pipeline (registry feature)
- Partner Register Search (registry feature)
- WebSub subscription and delivery documentation

## Notes for synthesis

The page is a brief orientation page that explicitly defers detail to three other documents: the Outgestion Pipeline page, the Partner Register Search page, and the WebSub subscription page. It draws a clear ownership boundary: hub mechanics belong to the platform WebSub service, while template/topic configuration belongs to the registry outgestion and partner-search features respectively. No contradictions observed; source is sparse by design — it is a signpost, not a spec.
