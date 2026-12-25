---
title: 'Notifications Deployment: Helm Values and Docker Build Args'
type: source
slug: source-gitbook-platform-platform-services-notifications-deployment
sources:
  - gitbook/platform/platform-services/notifications/deployment.md
related: []
tags:
  - notifications
  - deployment
  - helm
  - docker
  - registry
  - awe
  - novu
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 02ab788418436ae9542517dbbb39eb69a6e508268c1e4ecc450df11a9b33256b
source_urls:
  - https://docs.openg2p.org/platform/platform-services/notifications/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/notifications/deployment.md`, documenting the Helm values and Docker build arguments that configure the notification connector for the Registry and AWE products.

## Summary

The notification connector is deployed via shared Helm values under the `global.notification*` namespace and is consumed identically by the Registry staff API, Registry Celery worker, and AWE API — there is no service-specific prefix. The staff UI is treated separately: it loads a client-side adapter rather than sending notifications directly. The default provider is Novu, reached at `http://commons-novu-api:3000` in-cluster. Each product carries its own event-to-workflow-id map (Registry has 8 events across change requests, intake forms, and exports; AWE has 8 events across approval lifecycle transitions). The connector package is installed into API and Celery images at Docker build time via a `git+https://` pip URL controlled by `NOTIFICATION_REPO` and `NOTIFICATION_REF` build args.

## Key claims

- Registry staff API, Registry Celery worker, and AWE all read the same unprefixed `NOTIFICATION_*` environment variables; the shared Helm key is `global.notificationEnabled`, `global.notificationProvider`, etc.
- `notificationEnabled: false` skips every send; removing a single key from `notificationWorkflows` skips only that event.
- `NOTIFICATION_STAFF_PORTAL_BASE_URL` must be set to the public registry staff UI origin (e.g. `https://staff.example.org`) for export and AWE action links to include a host.
- The API key for Novu is optional at pod start — sends fail and are logged until the secret exists.
- The staff UI reads five separate Helm values (`notificationProvider`, `notificationApplicationIdentifier`, `notificationBackendUrl`, `notificationWebsocketUrl`, `notificationHmacSecretKey`) that configure the client adapter, not the connector.
- Staff UI must not point its browser at the in-cluster Novu API (`http://commons-novu-api:3000`); it must use the public `https://` hostname.
- Registry workflow map covers 8 events: `change_request.{created,approved,rejected}`, `intake_form.submission_{created,approved,rejected}`, `register_export.{completed,failed}`.
- AWE workflow map covers 8 events across the approval lifecycle: stage started/escalated/quorum-skipped, task reassigned/expired, request approved/rejected/cancelled.
- Connector is installed in Staff API and Celery images via `git+https://github.com/${NOTIFICATION_REPO}@${NOTIFICATION_REF}#subdirectory=connector`; AWE builds a wheel of the same URL.
- A registry variant image (`FROM` the platform base) inherits the connector version pinned in that base; the base must be rebuilt when the connector ref changes.

## Terminology introduced

- `NOTIFICATION_WORKFLOWS` — environment variable holding the JSON event-to-workflow-id map for a given product deployment.
- `NOTIFICATION_STAFF_PORTAL_BASE_URL` — public origin of the registry staff UI, used to construct deep-link URLs in notification payloads.
- `NOTIFICATION_APPLICATION_IDENTIFIER` — provider-side application identifier passed to the client adapter; must be copied from the Novu environment.
- `NOTIFICATION_SECRET_KEY` — server-only HMAC secret used by the staff UI server when constructing authenticated requests to the notification provider.
- `NOTIFICATION_REPO` / `NOTIFICATION_REF` — Docker build args controlling which git repo and ref the connector pip package is installed from.

## Cross-references

- Registry platform (registry staff API, Celery worker) — notification sender components
- AWE (Approval Workflow Engine) — notification sender component
- Novu — default notification provider, deployed as `commons-novu-api` in-cluster
- Registry staff portal UI — notification client (receiver/renderer), not sender
- Notification connector — the Python package installed at build time
- Notification client (`@openg2p/notification`) — the frontend package loaded by the staff UI

## Notes for synthesis

- The source draws a clear architectural split: connector (server-side sender, used by API/worker) vs client (browser-side receiver, used by staff UI). Entity pages for Registry and AWE should reflect this two-sided deployment pattern.
- The event-to-workflow-id maps are reproduced verbatim here as they carry domain meaning (the event taxonomy) that cannot easily be derived from code alone.
- The staff UI `NOTIFICATION_SECRET_KEY` is described as server-only HMAC; the trust model (why HMAC is needed here) is not explained in this source — a gap worth noting for the security/trust synthesis pass.
- The source notes that `Locale /en` is fixed in the notification provider workflow — this hard-coding may be a known limitation worth flagging in a concept page on notifications.
- Relationship between Registry and variant images is briefly mentioned but not elaborated; synthesis of the Registry entity should note the base/variant layering pattern.

## Links in the source

- [values.yaml](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/values.yaml)
- [questions.yaml](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/questions.yaml)
- [values.yaml](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/values.yaml)
- [questions.yaml](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/questions.yaml)
- [Staff API Dockerfile](https://github.com/OpenG2P/registry-platform/blob/develop/docker/staff-api/Dockerfile)
- [Celery Dockerfile](https://github.com/OpenG2P/registry-platform/blob/develop/docker/celery/Dockerfile)
- [AWE Dockerfile](https://github.com/OpenG2P/awe/blob/develop/Dockerfile)
