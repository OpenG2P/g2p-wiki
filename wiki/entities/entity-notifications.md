---
title: OpenG2P Notifications
type: entity
slug: entity-notifications
commit_sha: f9eb6191d296cf2636bca21ecce5df4e355e2875
sources:
  - raw/repos/notifications/README.md
related: []
tags:
  - notifications
  - connector
  - library
  - python
  - react
  - typescript
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/notifications/blob/f9eb6191d296cf2636bca21ecce5df4e355e2875/README.md
input_hash: 8759ddad8dab2677eab9a5cda2c590c8b345dff95a10fd59d82acfd631a02192
---
## Purpose

The notifications repository is a shared library and connector package, not a deployed service. It provides two independent artefacts for the OpenG2P stack: a Python `connector/` that wraps notification-send and send-bulk operations behind a factory/interface/provider abstraction, and a React `client/` that renders an in-app notification inbox. Any OpenG2P module that needs to dispatch notifications imports the Python connector; any frontend that needs to display a notifications inbox embeds the React client.

## Public surface

This is a library, not an HTTP service — there is no REST API or OpenAPI spec. The public surface is the programmatic API of the two packages:

- **Python connector** (`connector/`): a factory + interface + provider pattern for send and send-bulk operations. Callers import the factory, obtain a provider instance (e.g., SMS, email, push), and call `send()` or `send_bulk()`. The interface contract is defined once; multiple providers can be registered and swapped without caller changes.
- **React inbox client** (`client/`): a factory + interface + provider pattern mirroring the connector's structure on the frontend, used to retrieve and display notifications in the inbox UI. Provider implementations would connect to whatever notification-storage backend the deployment uses.

No machine-readable API spec is present in the ingested sources. See `README.md` for the directory map.

## Data model

No migration files or schema files are present in the ingested sources. The notifications repository does not appear to own a database directly. The connector is a dispatch adapter; the client is a display adapter. Persistent notification storage is expected to live in the downstream provider implementation or the calling service, not here.

## Rationale

The factory + interface + provider pattern is chosen deliberately to decouple notification dispatch from any single channel (email, SMS, push notification, etc.) and to decouple the inbox UI from any single storage backend. This allows the same connector to be reused across multiple OpenG2P modules and swapped to a different provider (e.g., from an internal bus to a cloud messaging service) without touching caller code. The split between `connector/` (Python, backend) and `client/` (React, frontend) reflects the two distinct integration points: producing notifications and consuming them.

Sources are silent on the specific trade-off that led to this repo being a standalone library package rather than co-located with a notifications service. Set `confidence: needs-review` on this section.

## State and lifecycle

Not applicable based on available sources. The library itself is stateless; lifecycle state for individual notifications (delivered, read, dismissed) would be owned by the provider implementation or the backend service, not by this package.

## Dependencies

- **Python** — connector package (`connector/`)
- **React / TypeScript** — inbox client (`client/`)
- **Calling services** — any OpenG2P backend module that imports the Python connector becomes a consumer; any OpenG2P frontend that embeds the React client becomes a consumer
- Specific runtime versions and third-party dependencies are not visible in the ingested sources

## Cross-layer flows

No existing flow pages cover the notification dispatch or inbox retrieval paths. Flows to document in future:

- Notification dispatch from a backend module via the Python connector — no flow page exists yet
- In-app inbox fetch and render via the React client — no flow page exists yet

## Deployment shape

The repository is a library package, not a service. It deploys as:
- A Python package (installable via pip or similar) for the connector
- An npm/React package for the inbox client

No Dockerfile, helm chart, or docker-compose file is present in the ingested sources, consistent with a library rather than a standalone service.

## Where to read deeper

- [`raw/repos/notifications/README.md`](https://github.com/OpenG2P/notifications/blob/develop/README.md) — directory map, lists the two package roots and their responsibilities
