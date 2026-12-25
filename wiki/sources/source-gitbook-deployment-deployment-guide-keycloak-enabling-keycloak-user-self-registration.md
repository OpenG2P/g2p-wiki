---
title: Enabling Keycloak User Self-Registration
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-keycloak-enabling-keycloak-user-self-registration
sources:
  - >-
    gitbook/deployment/deployment-guide/keycloak/enabling-keycloak-user-self-registration.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - keycloak
  - deployment
  - authentication
  - self-registration
  - security
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 2cdca6be6825220589eecc677b218b7eab462a17b22539824febb1fd09a848fb
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/keycloak/enabling-keycloak-user-self-registration
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/enabling-keycloak-user-self-registration.md`, part of the OpenG2P deployment guide series for Keycloak configuration.

## Summary

This guide describes how to enable self-registration for end users in a Keycloak realm deployed for public OpenG2P environments. It covers enabling login-tab options (user registration, email verification, forgot password, login with email), configuring SMTP email settings within the Kubernetes cluster, adding reCAPTCHA to the registration authentication flow, assigning default client roles to self-registered users, and verifying the registration flow through the Social Registry or PBMS application. The guide requires an in-cluster SMTP server and a publicly accessible Keycloak instance.

## Key claims

- Self-registration can be enabled per-realm in Keycloak Admin Console under Realm Settings → Login tab.
- Four login options must be enabled: User registration, Verify email, Forgot password, and Login with email.
- Email notifications require an SMTP server deployed within the same Kubernetes cluster; the [`openg2p/mail`](https://github.com/OpenG2P/openg2p-deployment/tree/main/charts/mail) helm chart (`openg2p-deployment/charts/mail`) is the reference chart.
- reCAPTCHA is added by duplicating the default `registration` authentication flow, creating `registration2`, binding it to the Registration flow, and configuring Google reCAPTCHA site key and secret key.
- Default roles for self-registered users are assigned via Realm Settings → User Registration by attaching the required client roles.
- Self-registered users receive the same Keycloak credentials across all applications integrated with that Keycloak instance.
- The Keycloak server must be publicly accessible for self-registration to work in public environments.

## Terminology introduced

- **registration2** — a copy of the default Keycloak `registration` authentication flow, created to safely add reCAPTCHA without modifying the built-in flow.
- **openg2p/mail helm chart** — the OpenG2P-provided Helm chart for deploying an in-cluster SMTP server (`openg2p-deployment/charts/mail`).

## Cross-references

- Keycloak Advanced Security guide (sibling page covering other security policies)
- Social Registry (SR) deployment documentation for client role configuration
- PBMS (Program and Benefit Management System) — one of the applications where self-registration can be verified
- Google reCAPTCHA — external service for generating site key and secret key used in the registration flow

## Notes for synthesis

- The guide references an archived PBMS page for configuring the Keycloak authentication provider, which may be stale (`products/pbms/_archive/previous-generation/...`); synthesis should flag this as a potentially outdated cross-reference.
- No mention of Keycloak version compatibility; reCAPTCHA flow duplication steps may differ across Keycloak versions.
- The guide assumes applications (Social Registry, PBMS) are already integrated with Keycloak; it does not cover that integration itself.
