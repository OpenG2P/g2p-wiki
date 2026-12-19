---
title: 'WebSub: Subscription and Delivery'
type: source
slug: source-gitbook-platform-platform-services-websub-subscription
sources:
  - gitbook/platform/platform-services/websub/subscription.md
related: []
tags:
  - websub
  - pubsub
  - delivery
  - hmac
  - kafka
  - registry
  - dci
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 8a35635faaeeef8fdefc6b7cc4901a39d732934505114c74e309035025e20509
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/websub/subscription
---
## Origin

GitBook page at `gitbook/platform/platform-services/websub/subscription.md`, describing how a publisher registers a WebSub topic, how a subscriber proves its callback URL, and how delivery is signed.

## Summary

All WebSub hub interactions are form-encoded POST requests to `{hubBaseUrl}/hub/`. Publishers register topics using `hub.mode=register` before subscribers can attach; the MOSIP hub returns `hub.mode=denied` in the body (even with HTTP 200) to signal authorization or validation failures. Subscribers post their callback URL and a mandatory shared secret; the hub then issues a `hub.challenge` GET to that callback, which must respond with the exact challenge string to prove URL ownership. Delivery is authenticated with an `X-Hub-Signature` header containing an HMAC-SHA256 digest (always 64 hex characters) of the raw POST body, keyed by the subscriber's `hub.secret`; the payload must not be parsed before this digest is verified using constant-time comparison. Kafka metadata topics (`registered-websub-topics`, `consolidated-websub-topics`, `registered-websub-subscribers`, `consolidated-websub-subscribers`) are used by the hub and consolidator internally; application topic names appear as values inside those messages, not as independent Kafka topics.

## Key claims

- All hub calls are form posts to `{hubBaseUrl}/hub/`; Registry's `WebsubHelper` appends `/hub/` automatically.
- An HTTP 200 response with `hub.mode=denied` in the body is treated as a failure by the MOSIP hub (used for authorization and validation failures).
- `hub.secret` is mandatory (must be non-empty) for this hub; subscriptions without it are rejected.
- The `hub.challenge` handshake proves the subscriber controls the callback URL at subscribe time; it is not a signing key and is not reused.
- Delivery signature is `X-Hub-Signature: sha256=<64 hex chars>`, computed as HMAC-SHA256 of the raw body bytes.
- Verification order is strictly: read raw bytes → compute HMAC → constant-time compare → then parse JSON. Parsing before verification is explicitly prohibited.
- The publisher payload signature (e.g., detached JWS on a DCI `on-search` envelope) is separate from hub delivery authentication and is not a hub feature.
- Registry registers topics from a Celery topic-registration worker, described with outgoing topics in the Outgestion Pipeline doc.
- Four Kafka metadata topics underpin the hub/consolidator: `registered-websub-topics`, `consolidated-websub-topics`, `registered-websub-subscribers`, `consolidated-websub-subscribers`.
- Application topic names (e.g., `programme-a-search`) are values inside Kafka metadata messages, not standalone Kafka topics.

## Terminology introduced

- **hub.mode** — form field controlling the operation type: `register`, `subscribe`, `publish`, `accepted`, `denied`.
- **hub.challenge** — a random value sent by the hub as a GET query param to verify callback URL ownership; the callback must echo it back verbatim.
- **hub.secret** — a subscriber-chosen shared secret used as the HMAC key for delivery signature verification; mandatory on this hub.
- **X-Hub-Signature** — delivery HTTP header carrying `sha256=<hex digest>` of the raw POST body.
- **WebsubHelper** — Registry utility class that constructs hub call URLs by appending `/hub/` to the base URL.
- **registered-websub-topics / consolidated-websub-topics / registered-websub-subscribers / consolidated-websub-subscribers** — Kafka metadata topics used internally by the hub and consolidator.

## Cross-references

- Registry Outgestion Pipeline (describes the Celery topic-registration worker and outgoing topics)
- DCI partner search (specifies the publisher-level detached JWS signing on `on-search` envelopes)
- WebSub Deployment page (covers `securityOn` configuration that governs `hub.mode=denied` behaviour)
- MOSIP WebSub hub (the specific hub implementation referenced for authorization failure handling)

## Notes for synthesis

- The source draws a clear three-level trust hierarchy: hub.challenge proves URL control, hub.secret/X-Hub-Signature proves delivery authenticity, and publisher JWS proves payload origin. Entity and concept pages on WebSub should capture this layered model explicitly.
- The prohibition on parsing before HMAC verification is a security-critical implementation constraint worth surfacing in any entity page on subscriber implementation patterns.
- The Kafka metadata topic naming convention (four fixed topics with application topics as values, not keys) is non-obvious and differs from typical Kafka usage patterns; worth flagging in any entity page covering the hub's internal architecture.
- `hub.secret` being mandatory is a stricter constraint than the WebSub spec requires; entity pages should note this as a deployment-specific restriction.
