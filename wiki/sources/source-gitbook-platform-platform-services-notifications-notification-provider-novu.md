---
title: Novu Notification Provider (Platform Services)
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
  - platform-services
  - helm
  - workflows
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: c3a66911957f7ab037c3a3f4cc887a9e72ba5c82abea0c89a48589f618a018b5
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/notifications/notification-provider/novu
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/notifications/notification-provider/novu.md`, part of the OpenG2P platform services / notifications section.

## Summary

Novu 3.19 is the default notification provider for OpenG2P. It is deployed via the `openg2p-commons-base` Helm chart (disabled by default), which provisions the API, Worker, WebSocket, and Dashboard containers alongside a MongoDB subchart and an S3 bucket in the commons Garage store. Product services never call Novu directly; they call the notification connector, which translates events into Novu trigger-API calls. The chart seeds workflow definitions via the v2 API; email and SMS integrations must be manually added in the Novu dashboard after deployment. The connector maps a `Recipient` object to the Novu trigger body and enforces a 100-event cap on bulk sends.

## Key claims

- `NOTIFICATION_PROVIDER=novu` on the connector and `provider: "novu"` on the client activate Novu; product services do not embed Novu directly.
- Commons chart version: Novu 3.19.0 images (`api`, `worker`, `ws`, `dashboard`) from `ghcr.io/novuhq/novu/`.
- In-cluster API endpoint is `http://commons-novu-api:3000`; public hostnames derive from `global.baseDomain` as `novu-api.{baseDomain}`, `novu-ws.{baseDomain}`, `novu.{baseDomain}`.
- The bootstrap Job writes the API key to the secret key `api-key` in `{release}-novu`; product services mount this as `NOTIFICATION_PROVIDER_API_KEY`. `NOVU_SECRET_KEY` is a separate key used only by the staff UI for inbox HMAC.
- Workflow seeds must use `POST /v2/workflows` with `origin: novu-cloud`; using `POST /v1/notification-templates` creates `novu-cloud-v1` workflows that the 3.19 dashboard cannot edit.
- Trigger IDs cannot contain dots or underscores; `change_request.created` becomes `change-request-created`. `NOTIFICATION_WORKFLOWS` maps dotted event keys to trigger IDs and also acts as an allow-list.
- Registrant change-request and intake workflows use email and SMS; staff register export uses in-app and email; AWE staff workflows (except quorum-skipped) use in-app and email; quorum-skipped uses in-app only.
- The connector's `send_bulk` sends a `{ "events": [...] }` body and refuses batches larger than 100.
- `transaction_id` in the trigger body is Novu's idempotency key; re-using it suppresses duplicate workflow runs.
- `first_name` in the trigger body carries the whole `recipient_name`; the connector does not split names.
- A skipped send returns `SUCCESS` with response `skipped`. A Novu result whose status is not `processed` returns `FAILURE`. An empty API key, missing `recipient_id`, or missing `workflow_id` raises `ValueError` before the HTTP call.
- Staff UI reads `NOTIFICATION_STAFF_PORTAL_BASE_URL` as `staff_portal_base_url` in the payload; locale (`/en`) is fixed inside the workflow URL and must not be included in Python path fields.
- `novu.enabled` defaults to `false`; it must be explicitly set to `true` after removing any standalone Novu release from the namespace.

## Terminology introduced

- **Notification connector** — the OpenG2P-side service that abstracts notification providers; product services call it, not Novu directly.
- **Notification client** — the client-side component (staff UI) that connects to Novu for the in-app inbox.
- **`NOTIFICATION_WORKFLOWS`** — environment variable mapping dotted event keys to Novu trigger IDs; also the allow-list controlling which events are sent.
- **`NOTIFICATION_PROVIDER_API_KEY`** — secret key product services use to authenticate against Novu (maps to `api-key` in the `{release}-novu` secret).
- **`NOVU_SECRET_KEY`** / **`NOTIFICATION_SECRET_KEY`** — separate secret used only by the staff UI for HMAC-signing in-app inbox sessions; not the send key.
- **`novu-cloud` origin** — the workflow origin value required so the Novu 3.19 dashboard can display and edit seeded workflows.
- **Commons S3 / Garage** — the in-cluster S3-compatible object store (`commons-garage:3900`) used by Novu for storage; bucket `novu` is created by the commons S3 init job.
- **AWE** — an OpenG2P module whose staff events (task assignments, quorum decisions) trigger Novu notifications.

## Cross-references

- Notification connector (`connector.md`) — the component that holds `NOTIFICATION_PROVIDER` and calls Novu.
- Notification client (`client.md`) — staff UI inbox component; reads `global.notificationApplicationIdentifier` and `NOTIFICATION_SECRET_KEY`.
- Workflows and payloads (`workflows-and-payloads.md`) — full event list and per-template payload field reference.
- `openg2p-commons-base` Helm chart ([`charts/openg2p-commons-base/values.yaml`](https://github.com/OpenG2P/commons/blob/develop/charts/openg2p-commons-base/values.yaml)) — owns the Novu deployment configuration.
- [`files/novu/workflow.json`](https://github.com/OpenG2P/commons/blob/develop/charts/openg2p-commons-base/files/novu/workflow.json) in the commons chart — the workflow seed file applied by the workflow Job.
- [`novu.py`](https://github.com/OpenG2P/notifications/blob/develop/connector/src/openg2p_notification/providers/novu.py) in the notifications connector repo — implements `send` and `send_bulk` against the Novu trigger API.
- Registry staff UI — mounts `NOTIFICATION_SECRET_KEY` for HMAC; opens the in-app inbox but does not collect email/SMS credentials.
- AWE (Automated Workflow Engine) — generates staff notification events consumed by Novu workflows.

## Notes for synthesis

- `novu.enabled` defaults to `false`, which is non-obvious; a deployment that forgets to set it will silently have no notifications even if the connector is configured.
- The distinction between `NOTIFICATION_PROVIDER_API_KEY` (send key) and `NOVU_SECRET_KEY` (HMAC/inbox key) is a known footgun explicitly called out in the source; worth surfacing in any entity page for the notification subsystem.
- Workflow seeding must target the v2 API; the v1 API produces incompatible workflow types. This version-specific constraint should be flagged if Novu is upgraded.
- The 100-event bulk-send cap is a hard limit enforced client-side; entity pages for systems that emit high-volume notifications (e.g., large registry exports) should note this constraint.
- Locale is hardcoded as `/en` inside workflow URL construction; this may be a gap for multi-language deployments.
- Bootstrap admin password is empty in chart defaults and must be set per environment — a security-relevant gap worth noting in deployment playbooks.
