---
title: WebSub Deployment
type: source
slug: source-gitbook-platform-platform-services-websub-deployment
sources:
  - gitbook/platform/platform-services/websub/deployment.md
related: []
tags:
  - websub
  - kafka
  - deployment
  - commons
  - registry
  - mosip
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f1bef4172ed917c680be2da079ba3f282fac0f79650f719e1a4776e2fa853f2a
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/websub/deployment'
---
## Origin

GitBook page at `gitbook/platform/platform-services/websub/deployment.md`, part of the OpenG2P Commons platform-services documentation.

## Summary

OpenG2P Commons Services deploys the MOSIP WebSub hub (`mosipid/websub-service:1.3.2`) and consolidator (`mosipid/consolidator-websub-service:1.3.2`) via a Helm chart. The hub is backed by an external Kafka broker (`commons-kafka:9092`) rather than an in-chart one. Hub authentication via MOSIP auth-manager (`securityOn`) is disabled in the Commons integration because Registry publishers do not obtain the required auth cookie; callback challenges and `X-Hub-Signature` remain active regardless. The Registry core `WebsubHelper` reads `REGISTRY_CORE_WEBSUB_BASE_URL` (default `http://commons-services-websub`), and the same URL must be confirmed in both the Partner API and Celery worker processes after any upgrade. Health and troubleshooting guidance covers hub denial, subscription rejection, and silent delivery failures.

## Key claims

- Commons deploys MOSIP hub image `mosipid/websub-service:1.3.2` and consolidator image `mosipid/consolidator-websub-service:1.3.2`.
- The chart does not install its own Kafka; it points to `commons-kafka:9092` via `kafkaInstallationName: commons-kafka`.
- In-cluster hub URL is `http://commons-services-websub`; the Registry chart value `global.websubBaseUrl` should be set to this root (without `/hub`).
- `securityOn: false` is the required Commons setting because Registry publishers do not send MOSIP auth-manager cookies; turning it on requires auth-manager deployed and all publishers/subscribers providing the cookie.
- Disabling `securityOn` does **not** disable callback challenges or `X-Hub-Signature`; subscribers still send `hub.secret`.
- `WebsubHelper` in `openg2p-registry-core` reads the env var `REGISTRY_CORE_WEBSUB_BASE_URL`.
- Partner API and Celery worker have their own env vars (`REGISTRY_PARTNER_API_WEBSUB_BASE_URL`, `REGISTRY_CELERY_WORKERS_WEBSUB_BASE_URL`) that must be confirmed after upgrades.
- Hub is used for topic registration (Outgestion Pipeline) and asynchronous search publish (DCI partner search).
- Health endpoints: hub at `/hub/actuator/health`, consolidator at `/consolidator/actuator/health`.
- `hub.mode=denied` with HTTP 200 indicates a `securityOn`/auth-manager/cookie mismatch.

## Terminology introduced

- **WebSub hub** — the MOSIP-provided publish/subscribe hub that brokers event delivery between Registry processes and subscribers.
- **Consolidator** — MOSIP WebSub consolidator service, deployed alongside the hub.
- **securityOn** — Helm/chart flag that enables MOSIP auth-manager cookie validation on register, publish, and subscribe calls to the hub.
- **hub.secret** — subscriber-supplied secret used for `X-Hub-Signature` HMAC verification; still active even when `securityOn` is false.
- **WebsubHelper** — utility class in `openg2p-registry-core` that handles hub interactions, reads `websub_base_url`.

## Cross-references

- OpenG2P Commons Services (platform deployment)
- MOSIP WebSub service and consolidator (external images)
- openg2p-registry-core (WebsubHelper class)
- Registry Partner API (uses `REGISTRY_PARTNER_API_WEBSUB_BASE_URL`)
- Registry Celery workers (uses `REGISTRY_CELERY_WORKERS_WEBSUB_BASE_URL`)
- Outgestion Pipeline (uses hub for topic registration)
- DCI partner search (uses hub for async search publish)
- Kafka (`commons-kafka`) as the message broker backend

## Notes for synthesis

- The `securityOn: false` decision is a deliberate integration constraint, not a security oversight — synthesis of an entity page for WebSub or Commons should capture this as a known operational limitation requiring MOSIP auth-manager to change.
- Kafka topic names are explicitly deferred to a sibling page (`subscription.md`); synthesis should link those two sources when both are ingested.
- The warning about confirming effective `websub_base_url` after upgrades signals a known operational footgun worth surfacing in any playbook or deployment entity page.
