---
title: 'Client: @openg2p/notification inbox library'
type: source
slug: source-gitbook-platform-platform-services-notifications-client
sources:
  - gitbook/platform/platform-services/notifications/client.md
related: []
tags:
  - notifications
  - frontend
  - npm
  - inbox
  - novu
  - staff-ui
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 7f1ee9df156d18ac9b42e00a3d87ea326b79da5363fa018f4d1ac20f6c8562e5
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/notifications/client'
---
## Origin

GitBook page at `gitbook/platform/platform-services/notifications/client.md` — part of the Platform → Platform Services → Notifications section of the OpenG2P documentation.

## Summary

This page documents [`@openg2p/notification`](https://github.com/OpenG2P/notifications/tree/develop/client) (version 0.1.0, MPL-2.0), the browser-side React library that renders a notification inbox bell and panel inside host apps such as the registry staff UI. The package communicates directly from the browser to the notification provider (Novu by default) through a provider-neutral `NotificationService` adapter registered via `NotificationFactory`; OpenG2P backends do not proxy inbox REST or WebSocket traffic. Sending notifications is explicitly out of scope for this package — that responsibility belongs to the connector. The page covers installation from a GitHub-hosted tarball, the `Inbox` component API, theming, the adapter contract for switching providers, and the registry staff UI's specific integration pattern including HMAC-based session setup derived from the Keycloak token.

## Key claims

- The package is [`@openg2p/notification`](https://github.com/OpenG2P/notifications/tree/develop/client) v0.1.0, published as CommonJS, ESM, and TypeScript types under `dist/`. Peer dependencies are `react`, `react-dom`, `lucide-react`, and (for the built-in Novu adapter) `@novu/js`.
- The registry staff UI installs the package as a packed tarball from GitHub: `https://github.com/OpenG2P/notifications/raw/refs/heads/develop/client/openg2p-notification-0.1.0.tgz`. The dependency lives in [`registry-platform/ui/staff-ui/package.json`](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/package.json).
- The browser connects directly to the notification provider API and WebSocket. OpenG2P backends do not proxy inbox traffic.
- `Inbox` must not render until `provider`, `applicationIdentifier`, and `subscriber.subscriberId` are all set.
- The subscriber id passed to the client must be the same value the connector uses as `recipient_id`.
- The built-in Novu adapter is registered as `"novu"` from [`src/providers/register.ts`](https://github.com/OpenG2P/notifications/blob/develop/client/src/providers/register.ts). An unrecognised provider name causes `NotificationFactory.create` to throw `Unknown provider "name"`, showing a connection error in the inbox.
- Adapters can be registered externally (at module scope before `Inbox` mounts) or added inside the package (by adding a file to `src/providers/` and registering in [`register.ts`](https://github.com/OpenG2P/notifications/blob/develop/client/src/providers/register.ts)).
- The `NotificationService` adapter contract defines 12 methods: `list`, `unreadCount`, `readCount`, `archivedCount`, `markRead`, `readAll`, `markSeen`, `archive`, `unarchive`, `onReceived`, `onUnreadCount`, and `disconnect`.
- The `Notification` type requires `id`, `title`, `body`, `read`, and `createdAt`; optional fields include `primaryAction`, `secondaryAction` (each with `label` and optional `redirect.url`), and a row-level `redirect`.
- The inbox rebuilds the service and calls `disconnect()` on the old one whenever `provider` or any connection field changes.
- The staff UI reads `NOTIFICATION_*` server-side environment variables and passes a runtime config to `Inbox`; `NOTIFICATION_SECRET_KEY` is never sent to the browser and is used only to compute the HMAC.
- Session setup: the layout reads `preferred_username` from the Keycloak access token cookie as `subscriberId`, computes `HMAC-SHA256(NOTIFICATION_SECRET_KEY, subscriberId)` as `subscriberHash` via `getNotificationHmac`, and passes both to `Inbox`.
- In Helm, `global.notificationProvider` feeds `NOTIFICATION_PROVIDER` on the staff API, Celery worker, and staff UI simultaneously. Changing it is only sufficient when both the Python image and the UI bundle carry the new provider implementation.
- When switching providers, notifications stored in the old provider do not migrate; the inbox only shows what the new provider holds.
- The default registry colour palette used when no `theme` is passed: `#EABB13` (accent), `#ED7C22` (accentHover), `#F3F1F4` (surfaceMuted), `#E1E1E1` (border), `#A1A1A1` (textMuted), `#000000` (text), `#FFFFFF` (surface/onAccent).

## Terminology introduced

- **[`@openg2p/notification`](https://github.com/OpenG2P/notifications/tree/develop/client)** — the npm package providing the browser inbox UI.
- **`Inbox`** — the main React component: bell icon, unread badge, dropdown panel.
- **`NotificationFactory`** — registry that maps provider name strings to adapter constructors; exposes `register(name, Class)` and `create(name, connection)`.
- **`NotificationService`** — provider-neutral interface (adapter contract) the inbox talks to.
- **`NovuNotificationService`** — the built-in Novu adapter, registered as `"novu"`.
- **`NotificationConnection`** — object passed to adapter constructors containing `subscriber`, `applicationIdentifier`, `subscriberHash`, `backendUrl`, `socketUrl`, `context`, `contextHash`.
- **`NotificationTheme`** — type for the `theme` prop on `Inbox`: `accent`, `accentHover`, `surface`, `surfaceMuted`, `text`, `textMuted`, `border`, `onAccent`, `accentSoft` (computed when omitted).
- **`subscriberHash`** — HMAC-SHA256 of `subscriberId`; authenticates the browser session with the provider without exposing the secret key.
- **`getNotificationHmac`** — server-side utility in the staff UI that extracts subscriber identity from the Keycloak token and computes the HMAC.
- **`NotificationInbox`** — the staff UI wrapper component (in `registry-platform`) that renders `Inbox` in the header.
- **`useInboxSession`** — hook exported by the package for custom UI inside `Inbox`.

## Cross-references

- Notifications connector (the sending side, sibling page `connector.md`)
- Novu notification provider (setup and configuration, `notification-provider/novu.md`)
- Notifications architecture page (`architecture.md`), specifically the Identity section
- Notifications deployment page (`deployment.md`) for Helm values
- Notifications workflows and payloads page (`workflows-and-payloads.md`)
- Registry platform staff UI (`registry-platform/ui/staff-ui`)
- Keycloak (identity provider used to derive `subscriberId`)
- Registry platform Helm chart (`global.notificationProvider` and related values)

## Notes for synthesis

- The page explicitly decouples client and connector: switching providers requires coordinated changes on both sides, plus creating matching workflows on the new provider system.
- The session flow (Keycloak token → `preferred_username` → HMAC) is a non-obvious integration pattern worth capturing in any entity or flow page about the notifications subsystem.
- The staff UI guard (`NotificationInbox` renders nothing without `notificationApplicationIdentifier`) is a potential operational footgun when switching to a provider that doesn't use that field — explicitly flagged in the source.
- The source is silent on how the initial subscriber registration/upsert happens on the provider side when a new user logs in for the first time; that may be covered in the connector page.
- Build and publish workflow (build tarball, commit it to the repo, dependent apps fetch from that path) is an unusual distribution pattern worth noting in any entity page for the notifications package.

## Links in the source

- [providers/novu.ts](https://github.com/OpenG2P/notifications/blob/develop/client/src/providers/novu.ts)
- [src/providers/index.ts](https://github.com/OpenG2P/notifications/blob/develop/client/src/providers/index.ts)
- [novu.test.ts](https://github.com/OpenG2P/notifications/blob/develop/client/src/providers/novu.test.ts)
- [NotificationInbox](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/src/components/layout/NotificationInbox.tsx)
- [ui/staff-ui](https://github.com/OpenG2P/registry-platform/tree/develop/ui/staff-ui)
- [ui/staff-ui/.env.example](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/.env.example)
- [getNotificationHmac](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/src/app/api/_lib/notification-hmac.ts)
- [clientSafeConfig.getAll()](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/src/app/api/_lib/client-safe-config.ts)
