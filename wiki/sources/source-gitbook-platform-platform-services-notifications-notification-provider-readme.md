---
title: Notification Provider README
type: source
slug: >-
  source-gitbook-platform-platform-services-notifications-notification-provider-readme
sources:
  - >-
    gitbook/platform/platform-services/notifications/notification-provider/README.md
related: []
tags:
  - notifications
  - novu
  - platform-services
  - workflow
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: db644a026cc896b680d80b368bd0d1acc785dbe9cbc1b9069b2227748e3b4730
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/notifications/notification-provider
---
## Origin

GitBook page at `gitbook/platform/platform-services/notifications/notification-provider/README.md`, part of the OpenG2P platform services documentation.

## Summary

The notification provider is the runtime that executes notification workflows: it selects the delivery channel, renders message copy, handles retries, and stores inbox state. It is not embedded directly by product services or the staff UI; instead, the connector triggers it and the client reads the inbox. Novu is the designated default notification provider. A sub-page documents Novu-specific concerns including Commons install, secrets management, workflow seeding, trigger body format, and email/SMS configuration.

## Key claims

- The notification provider is responsible for running workflows, choosing the channel, rendering copy, retrying delivery, and storing inbox state.
- Product services and the staff UI do not embed the notification provider directly.
- The connector is the component that triggers the notification provider.
- The client reads the inbox (not the notification provider directly).
- Novu is the default notification provider.
- Novu-specific setup covers Commons install, secrets, workflow seeding, and trigger body format.
- Email and SMS are covered under the Novu sub-page.

## Terminology introduced

- **Notification provider** — the runtime that executes notification workflows, manages channel selection, renders copy, retries delivery, and maintains inbox state.
- **Connector** — the component that triggers the notification provider (referenced but not defined in this page).
- **Client** — the component that reads the inbox from the notification provider.
- **Novu** — the default notification provider used in OpenG2P.

## Cross-references

- Notifications connector (triggers the notification provider)
- Notifications client (reads the inbox)
- Novu (default notification provider, documented in a sub-page)
- OpenG2P Commons deployment (Novu install referenced)
- Staff UI (explicitly noted as not embedding the notification provider)

## Notes for synthesis

- This is a brief overview/index page; the substance is in the Novu sub-page (`novu.md`). The entity or concept page for notifications should primarily draw on that child page for Novu-specific details.
- The separation between connector (triggers), provider (executes/stores), and client (reads) is a meaningful architectural pattern worth capturing in a concept or entity page on the notifications subsystem.
- No versioning or deployment topology details are present here; those are deferred to the Novu sub-page.
