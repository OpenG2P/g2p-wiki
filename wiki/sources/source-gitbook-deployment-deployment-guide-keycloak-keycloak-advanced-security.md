---
title: Keycloak Advanced Security
type: source
slug: source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security
sources:
  - gitbook/deployment/deployment-guide/keycloak/keycloak-advanced-security.md
related:
  - entity-openg2p-deployment
tags:
  - keycloak
  - security
  - authentication
  - mfa
  - password-policy
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: 72d24005852227dd3a2a3d21bd1184be1d95711d3415e82e274731eaf05b7182
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/keycloak-advanced-security
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-advanced-security.md` in the OpenG2P documentation repo.

## Summary

This guide covers enabling advanced security features in Keycloak for OpenG2P deployments. It describes how to configure password strength policies, account lockout via brute-force detection, and multi-factor authentication (MFA) using OTP. All configurations apply at the realm level. The password expiry and history policy section is marked TODO and is not yet documented.

## Key claims

- Password strength policies are configured under Keycloak Admin Console → Authentication Menu → Policies Section.
- Account lockout is enabled via Realm Settings → Security Defenses → Brute Force Detection, set to lock after 3 failed password attempts.
- MFA is enabled by copying the default Browser flow, naming it "Browser with 2FA", binding it to the Browser flow, and changing the Browser - Conditional OTP step from `Alternative` to `Required`.
- Self-registration is covered in a separate guide (`enabling-keycloak-user-self-registration.md`).
- Password expiry and history policy configuration is documented as TODO (not yet written).

## Terminology introduced

- **Browser with 2FA** — a copy of Keycloak's default Browser authentication flow with OTP set to Required, enabling 2FA for all browser logins.
- **Brute force detection** — Keycloak's built-in mechanism to lock accounts after repeated failed login attempts.

## Cross-references

- Keycloak User Self-Registration guide (referenced as a separate page)
- Keycloak Admin Console (the UI surface all configurations are made in)

## Notes for synthesis

- Password expiry and history policy section is explicitly marked TODO — this is a known gap in the source.
- The guide is scoped to a specific realm; synthesis passes should note that these are per-realm settings, not global Keycloak settings.
- No mention of which realm is used by default in OpenG2P deployments — this may need cross-referencing with deployment setup docs.
