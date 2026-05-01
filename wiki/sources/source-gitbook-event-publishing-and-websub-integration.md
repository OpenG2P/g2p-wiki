---
title: "Event Publishing and WebSub Integration"
type: source
slug: source-gitbook-event-publishing-and-websub-integration
sources: [gitbook/products/registry/registry/features/event-publishing-and-websub-integration.md]
related: []
tags: [registry, websub, event-publishing, interoperability, jinja, messaging]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/features/event-publishing-and-websub-integration.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry includes event publishing support using a WebSub-compatible mechanism. Whenever a registry record changes state, the system generates and publishes a notification to all subscribers that have registered interest in that registry or event type. Topics can be aligned with interoperability standards so external systems receive updates in standardized payload formats. Outgoing messages are produced by a template-driven mapping engine that converts internal registry records into structured payloads defined by interoperability specifications. The same registry event can be published in multiple formats by using separate topic namespaces, with Jinja templates stored as metadata configurations driving the transformations.

## Key claims

- The Base Registry has built-in event publishing support using a WebSub-compatible mechanism.
- A notification is published to subscribers whenever a registry record changes state.
- Subscribers register interest by registry type or event type.
- Topics can be aligned with interoperability standards, enabling standardized payload delivery to external systems.
- Outgoing messages are produced by a template-driven mapping engine that converts internal registry records into standard payload structures defined by interoperability specifications.
- The registry can publish the same event in multiple formats by using separate topic namespaces.
- Jinja templates, stored as metadata configurations, drive the payload transformation process.

## Terminology introduced

- **WebSub** — a publish-subscribe protocol used as the mechanism for registry event notifications.
- **Topic namespace** — a named channel used to separate different payload format variants of the same event.
- **Template-driven mapping engine** — the component that converts internal registry records into interoperability-standard payloads using Jinja templates.
- **Jinja templates** — the templating format used for message transformation; stored as metadata configurations within the registry.

## Cross-references

- Base Registry (the OpenG2P registry module that hosts this capability)
- WebSub (W3C publish-subscribe protocol standard)
- Interoperability specifications (external standards whose payload formats the registry targets)

## Notes for synthesis

- The source does not name which interoperability specifications are targeted (e.g., OpenID4VCI, G2P Connect, DCI); the entity synthesis pass should look for corroborating sources that identify the concrete standards.
- "Metadata configurations" for Jinja templates is mentioned but not elaborated — the synthesis pass should confirm where these configurations are stored (database, file system, admin UI).
- No mention of failure handling, retry logic, or subscriber management UI; the source is descriptive of the happy path only.
