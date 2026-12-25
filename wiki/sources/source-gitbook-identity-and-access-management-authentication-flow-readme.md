---
title: Authentication Flow — IAM README
type: source
slug: source-gitbook-identity-and-access-management-authentication-flow-readme
sources:
  - gitbook/identity-and-access-management/authentication-flow/README.md
related: []
tags:
  - iam
  - authentication
  - keycloak
  - staff-portal
  - agent-portal
  - bene-portal
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 27cff0104c26768e6dc1830084f6968dad47e6c38f311be9fd5509eb116d66c9
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management/authentication-flow
---
## Origin

GitBook page at `gitbook/identity-and-access-management/authentication-flow/README.md`, part of the IAM section of the OpenG2P documentation.

## Summary

IAM serves three distinct user groups — Staff Users (Web UI / Staff Portal), Agent Users (Agent App), and Bene Users (Web UI / Bene Portal) — each signing in through a dedicated client. After sign-in, Staff and Agent Users land on a tile-based application launcher; Bene Users receive no tiles and instead have all `bene`-typed applications available automatically. Application visibility and access are governed by two attributes on the IAM `applications` table: `user-type` (which group sees the tile) and `application-type` (what kind of application it is). A tile is listed if `user-type` matches the signed-in group, and enabled only if the user holds a role on that application's Keycloak client in the matching realm (`staff` or `agent`). Bene Users are an exception: they authenticate via eSignet, carry no IAM roles, and can reach every `bene`-typed application with all requests scoped to their own Beneficiary ID.

## Key claims

- Three user groups map to three clients: Staff Users → Staff Portal (Web UI), Agent Users → Agent App, Bene Users → Bene Portal (Web UI).
- Application tiles are sourced from the IAM `applications` table; every application is a row in that table.
- The `user-type` attribute (`staff`, `agent`, `bene`) determines which group's landing page lists an application.
- The `application-type` attribute can be `SPA-Registry`, `IB-Registry`, `Domain-Registry`, `PBMS`, or `Bridge`.
- For Staff and Agent Users, a tile is active only when the signed-in user holds a role on the application's Keycloak client in the appropriate realm; otherwise the tile is greyed out but still visible.
- Greyed-out tiles are intentionally visible so users know applications exist and can request access from an administrator.
- Bene Users authenticate through eSignet; IAM defines no roles for them.
- Bene Users can reach every `user-type = bene` application, but every request is restricted to the Beneficiary ID from the token.
- The Bene Portal uses the `user-type = bene` application rows as a discovery mechanism to find registries and application URLs.

## Terminology introduced

- **user-type** — an attribute on the `applications` table that routes an application to a specific user group's tile page (`staff`, `agent`, `bene`).
- **application-type** — an attribute on the `applications` table classifying the kind of application (`SPA-Registry`, `IB-Registry`, `Domain-Registry`, `PBMS`, `Bridge`).
- **application tile** — the visual launcher entry shown to Staff and Agent Users after sign-in; active or greyed-out based on role membership.
- **Bene Portal** — the beneficiary-facing Web UI; uses `applications` table rows for service discovery rather than presenting tiles.
- **eSignet** — the authentication mechanism used by Bene Users; distinct from the Keycloak-based login used by Staff and Agent Users.

## Cross-references

- IAM module / Identity and Access Management service
- Keycloak (realms: `staff`, `agent`)
- Staff Portal (staff-facing Web UI)
- Agent App
- Bene Portal (beneficiary-facing Web UI)
- eSignet (IdP for Bene Users)
- OpenG2P Social Registry (likely a `SPA-Registry` or `Domain-Registry` application type)
- PBMS (Payments and Benefits Management System, listed as an `application-type`)

## Notes for synthesis

- The source is a README-level overview; detail on each user group's authentication flow lives in sibling pages (`staff-portal-users.md`, `agent-portal-users.md`, `bene-portal-users.md`) not included here.
- The claim that Bene Users "can reach every `user-type = bene` application" with no role check is a notable security design decision worth flagging in an entity page on IAM — access is scoped by Beneficiary ID in the token rather than by Keycloak roles.
- The `applications` table serving dual duty as both an access-control registry and a service-discovery registry for the Bene Portal is a non-obvious design that synthesis passes should capture in the IAM entity page.
