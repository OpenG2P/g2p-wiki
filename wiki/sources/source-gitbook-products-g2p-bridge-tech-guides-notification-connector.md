---
title: G2P Bridge Notification Connector — Design & Implementation
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-notification-connector
sources:
  - gitbook/products/g2p-bridge/tech-guides/notification-connector.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - notification
  - connector
  - novu
  - extensibility
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: f6e757543edaaadcfdc5d4b90f69be32bf0455aba1896d3b736a0ce98e3c5c36
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/notification-connector
---
## Origin

GitBook tech guide at `gitbook/products/g2p-bridge/tech-guides/notification-connector.md`, part of the G2P Bridge connector documentation series.

## Summary

This source documents the design and reference implementation of the G2P Bridge notification connector. The connector system defines a `NotificationInterface` (in `openg2p-g2p-bridge-notification-connectors`) that callers implement to send notifications; the reference implementation (`NovuNotifier`) dispatches to the Novu platform via the `novu_py` SDK. Three notification types are supported — agency, warehouse, and beneficiary — each mapped to a separately configurable Novu workflow ID. The interface is consumed via a factory (`NotificationFactory.get_notifier()`) and is designed to be called from Celery workers. Failures return a `FAILURE` status rather than raising exceptions, making it safe to call from task-retry contexts.

## Key claims

- The module is named `openg2p-g2p-bridge-notification-connectors`; the primary implementation class is `NovuNotifier`.
- The `NotificationInterface.send_notification` method accepts a `notification_id`, an untyped `payload` (any JSON-serialisable object), a `NotificationType` enum value, and a `Recipient` model.
- Three `NotificationType` values are defined: `AGENCY_NOTIFICATION`, `WAREHOUSE_NOTIFICATION`, `BENEFICIARY_NOTIFICATION`; any other value raises a `ValueError`.
- The `Recipient` model accepts `recipient_id`, `recipient_name`, `recipient_email`, and `recipient_phone`; only `recipient_email` is used for actual delivery — phone is accepted but ignored.
- `NovuNotifier` maps each notification type to a Novu workflow ID via config (`novu_warehouse_workflow_id`, `novu_agency_workflow_id`, `novu_beneficiary_workflow_id`), all overridable via environment variables prefixed `g2p_bridge_notification_connectors_`.
- The Novu client is instantiated as a context manager (`with Novu(...)`) for resource cleanup.
- Success is determined by checking `novu_response.result.status.value == "processed"`; all other statuses yield `NotificationResponseStatus.FAILURE`.
- No retry logic exists inside the connector; retry responsibility lies with the Celery task layer.
- Default config contains a hardcoded API key (`149f3f3dff5493729136246b9454f315`) that must be overridden via environment variable in production.

## Terminology introduced

- **NotificationInterface** — the abstract base class connectors must implement to plug into G2P Bridge's notification system.
- **NovuNotifier** — the reference implementation backed by the Novu notification platform.
- **NotificationFactory** — factory class that returns the active `NotificationInterface` implementation via `get_notifier()`.
- **NotificationType** — enum distinguishing agency, warehouse, and beneficiary notification channels.
- **Novu workflow ID** — a Novu-platform concept; a pre-configured workflow that controls channel (email, SMS, push) and template for a given notification type.

## Cross-references

- G2P Bridge (the parent product this connector extends)
- Novu (external notification platform, `novu_py` Python SDK)
- Connector extensibility design — referenced as `design-specifications/connectors-and-extensibility.md` for the end-to-end connector authoring flow
- Celery (task queue used by Bridge workers that invoke the notifier)

## Notes for synthesis

- The phone field in `Recipient` is a documented dead end — it is part of the model but explicitly unused. The entity page for G2P Bridge should note this limitation if notification capabilities are described.
- The hardcoded default API key in `config.py` is a security concern called out by the source itself; synthesis should flag this if surfacing deployment guidance.
- No delivery-status tracking exists beyond the initial Novu trigger response — notable gap for any auditing or reconciliation flow.
- This connector follows the same factory/interface pattern as other Bridge connectors; cross-referencing with the mapper and bank connectors would reveal whether the pattern is uniform across the module.
