---
title: Keycloak Advanced Security
type: source
slug: source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security
sources:
  - gitbook/deployment/deployment-guide/keycloak/keycloak-advanced-security.md
related: []
tags:
  - keycloak
  - security
  - authentication
  - mfa
  - deployment
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: medium
source_hash: 72d24005852227dd3a2a3d21bd1184be1d95711d3415e82e274731eaf05b7182
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/keycloak-advanced-security
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-advanced-security.md`, part of the OpenG2P deployment guide series for Keycloak.

## Summary

This guide covers enabling advanced security features in Keycloak for a selected realm, including password strength policies, account lockout via brute-force detection, and multi-factor authentication (MFA). Password strength policies are configured under Authentication > Policies in the Keycloak Admin Console. Account lockout is set under Realm Settings > Security Defenses > Brute Force Detection, with a recommended threshold of 3 failed attempts. MFA is enabled by copying the default Browser flow, naming it "Browser with 2FA", changing the "Browser - Conditional OTP" step from Alternative to Required, and binding it as the active Browser flow. Password expiry and history policy is noted as TODO and not yet documented.

## Key claims

- Password strength policies are configured at Keycloak Admin Console → Authentication → Policies.
- Account lockout (brute-force detection) is configured at Realm Settings → Security Defenses, and the guide recommends locking after 3 wrong password attempts.
- MFA is enabled by duplicating the Browser flow, setting the "Browser - Conditional OTP" sub-step to Required, and binding the copy as the active Browser flow.
- All security configurations described apply to the currently selected realm; operators must be mindful of which realm they are modifying.
- Password expiry and history policy is explicitly marked TODO — not yet implemented or documented.
- Self-registration configuration is covered in a separate linked guide (Keycloak User self-registration).

## Terminology introduced

- **Browser with 2FA** — the name recommended for the copied Browser authentication flow used to enforce two-factor authentication.
- **Browser - Conditional OTP** — a sub-step within the Browser authentication flow that controls whether OTP (one-time password) is required; set to `Required` to enforce MFA.
- **Brute force detection** — Keycloak's built-in mechanism for detecting repeated failed login attempts and triggering account lockout.

## Cross-references

- Keycloak Admin Console
- Keycloak User self-registration guide (separate page: `enabling-keycloak-user-self-registration.md`)

## Notes for synthesis

- The password expiry and history policy section is explicitly a TODO — any entity page for Keycloak security should flag this as a documented gap, not a complete feature.
- The guide is realm-scoped; the source does not specify which realm(s) are expected to have these settings applied in a standard OpenG2P deployment, which may vary by environment.
- No specific password strength rules (minimum length, complexity requirements) are listed in text — they are shown only in an embedded screenshot, so the exact policy values are not recoverable from this source.
