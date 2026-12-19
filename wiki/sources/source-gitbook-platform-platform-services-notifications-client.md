---
title: 'Client: @openg2p/notification inbox library'
type: source
slug: source-gitbook-platform-platform-services-notifications-client
sources:
  - gitbook/platform/platform-services/notifications/client.md
related: []
tags:
  - notification
  - frontend
  - npm
  - react
  - inbox
  - novu
  - adapter-pattern
  - staff-ui
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 26a5dde02955455af86c6409f84faecad710192c87e1ec6ae18ed9d81fc48bb2
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/notifications/client
---
## Origin

GitBook page at `gitbook/platform/platform-services/notifications/client.md` documenting the `@openg2p/notification` npm package — the inbox UI library consumed by the registry staff UI and any other OpenG2P host app.

## Summary

`@openg2p/notification` (version 0.1.0, MPL-2.0) is a React library that renders an inbox bell with unread badge, dropdown panel, and filter/archive controls. It connects the browser directly to a notification provider (Novu by default) through an adapter pattern: the host app passes a provider name and connection config to `Inbox`, which calls `NotificationFactory.create()` to get a `NotificationService` implementation. This keeps host apps decoupled from any provider SDK. The package does not send notifications — that responsibility belongs to the connector (Python-side). The registry staff UI installs the package as a packed tarball from GitHub and derives the subscriber identity from the Keycloak access token at layout-load time, computing an HMAC of `preferred_username` as the subscriber hash when a secret key is configured.

## Key claims

- The package is published as CommonJS, ESM, and TypeScript types under `dist/`; peer dependencies are `react`, `react-dom`, and `lucide-react`; the built-in Novu adapter adds `@novu/js` as a dependency.
- The browser connects directly to the notification provider's API and WebSocket; OpenG2P backends do not proxy inbox REST or WebSocket traffic.
- `NotificationFactory` resolves adapters by string name; the built-in name is `"novu"`, registered in `src/providers/register.ts` (the only file listed under `sideEffects`). An unknown name throws `Unknown provider "name"` and renders a connection error.
- `Inbox` must not be rendered until `provider`, `applicationIdentifier`, and `subscriber.subscriberId` are all set; the subscriber id must match the value the connector uses as `recipient_id`.
- The `NotificationService` adapter contract defines twelve methods: `list`, `unreadCount`, `readCount`, `archivedCount`, `markRead`, `readAll`, `markSeen`, `archive`, `unarchive`, `onReceived`, `onUnreadCount`, and `disconnect`.
- In the registry staff UI, session setup derives `subscriberId` from the Keycloak token's `preferred_username` (never from the query string); `HMAC-SHA256` of that value is computed server-side when `NOTIFICATION_SECRET_KEY` is set and passed to the browser as `subscriberHash`.
- Server-side environment variables (`NOTIFICATION_PROVIDER`, `NOTIFICATION_APPLICATION_IDENTIFIER`, `NOTIFICATION_BACKEND_URL`, `NOTIFICATION_WEBSOCKET_URL`, `NOTIFICATION_SECRET_KEY`) are read in the Next.js layout; `NOTIFICATION_SECRET_KEY` is never sent to the browser.
- Switching providers requires both the connector (Python image) and the client (UI bundle adapter) to change; a single Helm value `global.notificationProvider` feeds both sides in Registry.
- Notifications stored in the old provider do not migrate when switching providers.
- The registry staff UI installs the package from a packed tarball at `github.com/OpenG2P/notifications/raw/refs/heads/develop/client/openg2p-notification-0.1.0.tgz`; a new tarball committed at that path is what `npm install` fetches.
- `accentSoft` theme token is computed from `accent` and `surface` when omitted; CSS variables are accepted for all theme tokens.
- `useInboxSession` is exported for host apps that need custom UI inside `Inbox`.

## Terminology introduced

- **NotificationFactory** — static registry mapping provider names to adapter classes; the entry point for creating a `NotificationService` at runtime.
- **NotificationService** — provider-neutral interface (twelve methods) that all adapters must implement.
- **NovuNotificationService** — built-in adapter registered as `"novu"`.
- **subscriber / subscriberId** — the per-user identity that connects the browser session to the notification provider; must equal the connector's `recipient_id`.
- **subscriberHash** — HMAC-SHA256 of `subscriberId` using `NOTIFICATION_SECRET_KEY`; used to authenticate the browser session with the provider when HMAC is enabled.
- **applicationIdentifier** — provider-level application or tenant identifier; required by Novu, optional for other adapters.
- **NotificationConnection** — the connection config object passed from `Inbox` props to the adapter constructor.
- **NotificationTheme** — typed object for theming the inbox; CSS variables are accepted.
- **`register.ts`** — the only `sideEffects` entry in `package.json`; ensures provider registration survives tree-shaking.

## Cross-references

- Notification connector (Python-side sender) — described in `connector.md` sibling page; client and connector are switched together.
- Novu notification provider — documented in `notification-provider/novu.md`; email and SMS delivery credentials are configured there.
- Registry staff UI (`registry-platform/ui/staff-ui`) — reference host app; installs the package, renders `NotificationInbox` in the header.
- Notifications architecture page (`architecture.md`) — defines the Identity section explaining subscriber id semantics.
- Notifications workflows-and-payloads page — defines event keys and payload fields that remain unchanged when switching providers.
- Deployment page (`deployment.md`) — covers Helm values and staff UI env var mapping.
- Keycloak — provides the access token from which `subscriberId` and `subscriberHash` are derived.

## Notes for synthesis

- The subscriber id derivation (Keycloak `preferred_username`) is defined in the staff UI, not in the package itself; entity pages for the notifications system should note this coupling.
- The tarball-based distribution model (committing a `.tgz` to GitHub and installing via raw URL) is unusual and operationally load-bearing — worth flagging in any entity page about the notifications client so operators know how to update it.
- The page states the staff UI `NotificationInbox` renders nothing without `notificationApplicationIdentifier` even if the new provider does not need it; this is a migration footgun when switching providers.
- The `context` and `contextHash` connection fields are listed in the adapter contract table but not explained beyond "optional scoping values — Novu passes them through"; synthesis should leave these as low-confidence or flag for review if future sources clarify their purpose.
