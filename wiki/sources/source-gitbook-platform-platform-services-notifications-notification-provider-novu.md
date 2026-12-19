---
title: 'Novu: Default Notification Provider'
type: source
slug: >-
  source-gitbook-platform-platform-services-notifications-notification-provider-novu
sources:
  - >-
    gitbook/platform/platform-services/notifications/notification-provider/novu.md
related: []
tags:
  - notifications
  - novu
  - commons
  - helm
  - workflows
  - email
  - sms
  - in-app
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 0e20c9db04ed54e923c1e33d1e1786e9c5f026bc7f98c97b1f06cd70d7ce26ed
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/notifications/notification-provider/novu
---
## Origin

GitBook page at `gitbook/platform/platform-services/notifications/notification-provider/novu.md`, part of the OpenG2P platform/platform-services/notifications section.

## Summary

Novu 3.19 is the default notification provider for OpenG2P, deployed via the `openg2p-commons-base` Helm chart with `NOTIFICATION_PROVIDER=novu` on the connector. The chart installs four Novu containers (API, Worker, WebSocket, Dashboard), wires them to MongoDB and an S3 bucket (`novu`), and exposes them through Istio virtual services derived from `global.baseDomain`. The chart seeds workflows via `POST /v2/workflows` (not the older v1 API) but deliberately does not create email or SMS provider integrations — operators add those in the Novu dashboard. The connector's Novu provider maps the `Recipient` object onto a Novu trigger body and enforces an idempotency key via `transaction_id`; `send_bulk` is capped at 100 events.

## Key claims

- Novu is activated by setting `NOTIFICATION_PROVIDER=novu`; `novu.enabled` defaults to `false` and must be explicitly set.
- The commons chart deploys Novu API, Worker, WebSocket, and Dashboard at versions `3.19.0` from `ghcr.io/novuhq/novu/`.
- In-cluster API endpoint is `http://commons-novu-api:3000`; public hostnames are templated as `novu-api.{baseDomain}`, `novu-ws.{baseDomain}`, `novu.{baseDomain}`.
- Novu object storage uses the commons S3 instance (`commons-garage:3900`), bucket `novu`, created by the commons S3 init Job.
- Bootstrap writes the API key to Secret `{release}-novu`, key `api-key`; product services mount this as `NOTIFICATION_PROVIDER_API_KEY`.
- `NOVU_SECRET_KEY` (key `novu-secret-key` in the same Secret) is for staff UI inbox HMAC — it must NOT be used as `NOTIFICATION_PROVIDER_API_KEY`.
- The chart seeds workflows using `POST /v2/workflows` with origin `novu-cloud`; using the v1 API creates `novu-cloud-v1` workflows that the 3.19 dashboard cannot edit.
- Workflow trigger IDs cannot contain dots or underscores; `change_request.created` maps to trigger id `change-request-created`.
- `NOTIFICATION_WORKFLOWS` maps dotted event keys to trigger ids and acts as an allow-list; removing a key stops that event from being sent.
- Registrant change request and intake workflows use Email + SMS (no in-app); staff export uses In-app + Email; AWE staff events use In-app + Email; AWE quorum-skipped uses In-app only.
- The connector's `send_bulk` refuses more than 100 events per call.
- `transaction_id` is the Novu idempotency key; re-sending the same id will not trigger a duplicate workflow run.
- `first_name` in the trigger body is the full `recipient_name` — the connector does not split names.
- A skipped send (disabled or unmapped event) returns `SUCCESS` with response `skipped`; a Novu result with status other than `processed` returns `FAILURE`; empty `api-key`, missing `recipient_id`, or missing `workflow_id` raises `ValueError` before the HTTP call.

## Terminology introduced

- **Novu** — the self-hosted open-source notification infrastructure product used as OpenG2P's default notification backend.
- **`novu.enabled`** — Helm value controlling whether the commons chart installs the Novu subchart; defaults to `false`.
- **`novu-cloud` origin** — the workflow origin value required so the Novu 3.19 dashboard can open and edit a seeded workflow.
- **`NOTIFICATION_WORKFLOWS`** — environment variable mapping dotted event keys to Novu trigger IDs; also serves as the event allow-list.
- **`transaction_id`** — the Novu idempotency key embedded in each trigger call; constructed as `{event_key}:{notification_id}:{recipient_type}:{recipient_id}`.
- **`NOVU_SECRET_KEY`** — the inbox HMAC key used by the staff UI, distinct from the send API key.
- **`NOTIFICATION_PROVIDER_API_KEY`** — the send API key product services and the connector use; maps to the `api-key` entry in the Novu Secret.
- **`send_bulk`** — connector method sending up to 100 Novu triggers in a single `{ "events": [...] }` call.

## Cross-references

- Notification connector (connector.md) — product services call the connector rather than Novu directly.
- Notification client (client.md) — staff UI uses `global.notificationApplicationIdentifier` and mounts `NOVU_SECRET_KEY` as `NOTIFICATION_SECRET_KEY` for inbox HMAC.
- Workflows and payloads (workflows-and-payloads.md) — full event list and per-template payload field definitions.
- openg2p-commons-base Helm chart — owns the Novu subchart, Secret, bootstrap Job, workflow seed Job, and Istio virtual services.
- openg2p-deployment — publishes the commons chart.
- AWE (Accountability and Workflow Engine) — one of the product services whose staff events flow through Novu.
- Social Registry staff portal — mounts `NOVU_SECRET_KEY` for inbox; does not collect email/SMS provider credentials.

## Notes for synthesis

- The chart deliberately splits concerns: it installs Novu but does not create email or SMS integrations — operators must do that manually in the dashboard. This is an intentional operator responsibility boundary worth surfacing in the entity page.
- `novu.enabled` defaulting to `false` means a fresh commons install ships without a live notification backend until an operator explicitly enables it. This could surprise implementers expecting notifications out of the box.
- The v1 vs v2 workflow API distinction is a sharp edge: seeding via `/v1/notification-templates` silently creates workflows the dashboard cannot edit. This should be called out in any entity or playbook covering notification setup.
- The `NOVU_SECRET_KEY` / `NOTIFICATION_PROVIDER_API_KEY` confusion is explicitly warned against in the source; worth noting in any entity page covering the notification stack.
- The cap of 100 events for `send_bulk` is a hard operational limit with no retry or chunking described in this source.
