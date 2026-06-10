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
  - deployment
  - security
  - authentication
  - self-registration
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 4eb5a99da18bbb6d540b70c3d141af2d99a0fb4fb76d0621bf5d681168b71035
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/enabling-keycloak-user-self-registration
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/keycloak/enabling-keycloak-user-self-registration.md`, covering Keycloak user self-registration configuration for public OpenG2P environments.

## Summary

This guide describes how to enable Keycloak user self-registration for public-facing OpenG2P deployments. It walks through configuring realm-level login settings, connecting an SMTP server (deployed in-cluster via the `openg2p/mail` helm chart) for email notifications, adding reCAPTCHA to the registration flow, and assigning default client roles to self-registered users. Prerequisites are a publicly accessible Keycloak server and an in-cluster SMTP server. Once configured, users of Social Registry or PBMS applications see a Register link on the Keycloak login page and can self-onboard with email verification and two-factor authentication.

## Key claims

- Self-registration requires Keycloak to be publicly accessible and an SMTP server deployed inside the same Kubernetes cluster (via `openg2p/mail` helm chart).
- Four login options must be enabled in Realm Settings → Login tab: **User registration**, **Verify email**, **Forgot password**, and **Login with email**.
- Email settings (SMTP host, port, credentials) are configured under Realm Settings → Email section, covering both Template and Connection & Authentication subsections.
- reCAPTCHA is added by copying the default `registration` flow to a new flow (e.g., `registration2`), binding it as the Registration flow, and adding the reCAPTCHA step with keys generated from Google reCAPTCHA.
- Default roles for self-registered users are assigned via Realm Settings → User Registration by attaching the required client roles (e.g., for SR or PBMS).
- Self-registered users can use their Keycloak credentials across any application that integrates with Keycloak authentication.
- Verification flow: user clicks Register on the Keycloak login page → fills details → completes 2FA → receives confirmation email → confirms email → logs in.

## Terminology introduced

- **User self-registration** — Keycloak realm feature allowing users to create their own accounts without admin provisioning.
- **Registration flow** — Keycloak authentication flow governing the registration steps; customised here to add reCAPTCHA.
- **reCAPTCHA** — Google's bot-protection challenge, integrated into the Keycloak registration flow via site key and secret key.
- **Verify email** — Keycloak option requiring users to confirm their email address after registering.
- **openg2p/mail** — Helm chart (`openg2p/openg2p-deployment`) providing in-cluster SMTP service for Keycloak email notifications.

## Cross-references

- Keycloak Advanced Security guide (sibling page in the same deployment guide section)
- Social Registry deployment documentation (for client role configuration)
- PBMS previous-generation Keycloak authentication provider configuration guide
- OpenG2P Social Registry (SR) application
- OpenG2P PBMS application

## Notes for synthesis

- The guide is procedural and operational; it does not describe why self-registration is enabled (public vs. private deployments) beyond the brief mention of "public environments."
- The reCAPTCHA step requires external Google credentials — this is an external dependency not covered by the OpenG2P helm charts.
- The guide references Odoo ("users can log in to odoo application") in the verification step, revealing that SR/PBMS run on Odoo under the hood, though this is not the guide's focus.
- No mention of Keycloak version constraints or compatibility notes; the procedure may vary across Keycloak versions.
