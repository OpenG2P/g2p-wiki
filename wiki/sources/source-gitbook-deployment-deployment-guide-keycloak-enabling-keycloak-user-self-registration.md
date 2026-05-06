---
title: Enabling Keycloak User Self-Registration
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-keycloak-enabling-keycloak-user-self-registration
sources:
  - >-
    gitbook/deployment/deployment-guide/keycloak/enabling-keycloak-user-self-registration.md
related: []
tags:
  - keycloak
  - authentication
  - self-registration
  - deployment
  - security
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 4eb5a99da18bbb6d540b70c3d141af2d99a0fb4fb76d0621bf5d681168b71035
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/enabling-keycloak-user-self-registration
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/enabling-keycloak-user-self-registration.md`, part of the OpenG2P deployment guide series for Keycloak configuration.

## Summary

This guide provides step-by-step instructions for enabling Keycloak user self-registration in public OpenG2P environments. It requires an SMTP server deployed within the same Kubernetes cluster and a publicly accessible Keycloak instance. The procedure covers enabling registration options in Realm Settings, configuring SMTP-based email notifications, adding Google reCAPTCHA to the registration flow, assigning default client roles to self-registered users, and verifying the registration flow end-to-end through Social Registry or PBMS applications.

## Key claims

- Self-registration requires an SMTP server installed inside the same Kubernetes cluster; the `openg2p/mail` helm chart under `openg2p-deployment` provides this.
- The Keycloak server must be publicly accessible for self-registration to function.
- Four Login tab options must be enabled in Realm Settings: User registration, Verify email, Forgot password, and Login with email.
- The recommended reCAPTCHA integration requires duplicating the built-in `registration` flow as `registration2`, binding it as the active Registration flow, then adding the reCAPTCHA step with a Google-generated site key and secret key.
- Default client roles for self-registered users are assigned via **Realm Settings → User Registration**; full SR or PBMS access requires creating and assigning the appropriate client roles there.
- Once registered in Keycloak, users can use the same credentials across all applications integrated with Keycloak authentication.
- Self-registration can be configured in an existing realm or in a dedicated realm created for public environments.

## Terminology introduced

- **registration2** — a copy of the default Keycloak `registration` flow created to allow reCAPTCHA customisation without modifying the built-in flow.
- **User Registration (Realm Settings tab)** — the Keycloak realm configuration location where default roles for self-registered users are assigned.

## Cross-references

- Keycloak Advanced Security guide (sibling page `keycloak-advanced-security.md`) — referenced for additional security policies.
- `openg2p/mail` helm chart in the `openg2p-deployment` repository — provides the in-cluster SMTP server required for email notifications.
- Social Registry deployment documentation (`docs.openg2p.org/social-registry/deployment`) — referenced for client role configuration details.
- PBMS Keycloak authentication provider configuration guide — referenced for integrating applications with Keycloak login.
- Social Registry (SR) and PBMS — the OpenG2P applications used to verify the self-registration flow.

## Notes for synthesis

- The guide targets public-facing deployments specifically; it does not discuss whether self-registration is recommended or safe for internal/government-only deployments.
- No mention of multi-realm isolation strategy beyond a brief note that a separate realm can be created; the tradeoffs are not discussed.
- The reCAPTCHA flow requires Google services, which may conflict with air-gapped or restricted network deployments documented elsewhere in the deployment guide.
