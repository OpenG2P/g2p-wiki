---
title: G2P Bridge Notification Connector
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-notification-connector
sources:
  - gitbook/products/g2p-bridge/tech-guides/notification-connector.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
tags:
  - g2p-bridge
  - notifications
  - novu
  - connectors
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 15d3be880facbf3d8d95e852fcea3b48311c6aae42dc6c0d3d4482149d893317
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/notification-connector
---
## Origin

GitBook technical guide at `gitbook/products/g2p-bridge/tech-guides/notification-connector.md`, describing the design and implementation of the G2P Bridge notification connector module.

## Summary

The `openg2p-g2p-bridge-notification-connectors` module provides a pluggable notification interface for G2P Bridge, with a reference implementation (`NovuNotifier`) that routes notifications through the Novu platform. Three notification types are supported — agency, warehouse, and beneficiary — each mapped to a separate pre-configured Novu workflow ID. Delivery is currently email-only; the recipient model accepts a phone field but it is not used. Failures are returned as a `FAILURE` status in the response rather than raised as exceptions, making the connector safe to call from Celery workers without crashing the task. A factory class (`NotificationFactory`) provides the single access point for obtaining a notifier instance.

## Key claims

- The module defines a `NotificationInterface` base class with a single `send_notification` method that all implementations must honour.
- Three notification types are defined: `AGENCY_NOTIFICATION`, `WAREHOUSE_NOTIFICATION`, and `BENEFICIARY_NOTIFICATION`; passing any other type raises `ValueError`.
- The `NovuNotifier` implementation maps each notification type to a Novu workflow ID configured via environment variables with prefix `g2p_bridge_notification_connectors_`.
- Novu is called via the `novu_py` SDK using a context-manager pattern; the `TriggerEventRequestDto` passes `recipient.recipient_email` as the delivery address.
- Success is determined by checking `novu_response.result.status.value == "processed"`; any other value returns `FAILURE` status.
- Phone number is accepted in the `Recipient` model but is not passed to Novu; SMS/push delivery would require separate Novu workflow configuration.
- No retry logic exists inside the connector; retry responsibility is delegated to the Celery task layer.
- Default configuration contains a hardcoded `novu_api_key`; production deployments must override it via environment variable.

## Terminology introduced

- **NovuNotifier** — the concrete implementation of `NotificationInterface` that delivers via the Novu platform.
- **NotificationFactory** — factory class providing `get_notifier()` as the single access point for the active notifier.
- **NotificationType** — enum with values `AGENCY_NOTIFICATION`, `WAREHOUSE_NOTIFICATION`, `BENEFICIARY_NOTIFICATION`.
- **Novu workflow ID** — a per-notification-type identifier configured in Novu that determines the template and channel used for delivery.
- **NotificationResponseStatus** — enum (`SUCCESS` / `FAILURE`) returned by the connector regardless of whether an exception occurred.

## Cross-references

- G2P Bridge (parent product)
- Novu (external notification platform, self-hosted or cloud)
- Celery (task queue; the connector is designed to be called from Celery workers)
- OpenG2P G2P Bridge notification connectors module (`openg2p-g2p-bridge-notification-connectors`)

## Notes for synthesis

- The hardcoded default `novu_api_key` in `config.py` is a security concern flagged in the source itself; entity or deployment pages should note that this must be overridden in production.
- Phone-based delivery is structurally absent despite the model accepting it — worth flagging if a beneficiary notification requirement involves SMS.
- No inbound links exist yet to this connector from other G2P Bridge tech-guide sources; cross-reference once disbursement or Celery worker pages are ingested.
