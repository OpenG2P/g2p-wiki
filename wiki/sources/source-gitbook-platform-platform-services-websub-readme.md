---
title: WebSub Platform Service — README
type: source
slug: source-gitbook-platform-platform-services-websub-readme
sources:
  - gitbook/platform/platform-services/websub/README.md
related: []
tags:
  - websub
  - pubsub
  - kafka
  - platform-services
  - outgestion
  - dci
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e3f6707369d635b1c795d12351e6ba5fe7ba5e7315dad99352466daff7af983b
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/websub'
---
## Origin

GitBook page at `gitbook/platform/platform-services/websub/README.md` — the README for the shared WebSub hub platform service.

## Summary

OpenG2P runs a shared [WebSub](https://www.w3.org/TR/websub/) hub as a platform-level event delivery service. Publishers register topics and post content; the hub verifies subscriber callbacks, stores topic and subscription changes as Kafka events, and delivers signed payloads to every verified subscriber. The hub itself is stateless — a companion consolidator component folds Kafka events into the shared state that all hub instances read. Both components are deployed together via Commons Services using the MOSIP hub and consolidator. Currently two Registry subsystems publish to the hub: the outgestion pipeline (approved register changes after template transformation) and the Partner API (asynchronous DCI `on-search` results).

## Key claims

- The WebSub hub is a shared delivery service, not part of the Registry application; Registry and other products call it over HTTP.
- The hub accepts topic registration, manages subscriptions, verifies callback ownership via a challenge, and delivers publishes to all verified subscribers.
- Each delivery is signed with the subscriber's `hub.secret` when one was provided.
- The hub is stateless; a Kafka-backed consolidator maintains the durable state that every hub instance reads — both components are required.
- Commons Services deploys the MOSIP hub and consolidator.
- Registry outgestion publishes approved register changes (after template transformation) to the hub.
- Registry Partner API publishes asynchronous DCI `on-search` results for individual partners via the hub.

## Terminology introduced

- **WebSub hub** — the W3C WebSub-compliant shared delivery service used across OpenG2P products.
- **Consolidator** — the companion process that folds Kafka events into the hub's shared state; required alongside the stateless hub instances.
- **hub.secret** — per-subscriber secret used to sign deliveries with `X-Hub-Signature`.
- **Callback challenge** — hub mechanism to verify that the subscriber controls the registered callback URL before delivering events.

## Cross-references

- Registry outgestion pipeline (publishes approved register changes)
- Registry Partner API / DCI partner search (publishes async `on-search` results)
- Commons Services (deploys the hub and consolidator)
- MOSIP hub (the upstream hub implementation used)
- Kafka (event store backing the consolidator)

## Notes for synthesis

- The hub is a cross-cutting platform dependency — any entity page for Registry or future products that use push delivery should reference it.
- The consolidator is architecturally significant (stateless hub + stateful consolidator pattern) and worth capturing in a concept or entity page for WebSub/Commons Services.
- The source does not describe the hub's deployment configuration, scaling, or failure-recovery behaviour beyond noting statelesness; those details are gaps.
