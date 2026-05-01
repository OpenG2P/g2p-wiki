---
title: ID Authentication Process (Social Registry User Guide)
type: source
slug: source-gitbook-id-authentication-process
sources: [gitbook/products/registry/registry/social-registry/features/id-integration/id-authentication/user-guides/id-authentication-process.md]
related: []
tags: [social-registry, id-authentication, user-guide, esignet, biometrics]
created: 2026-05-01
updated: 2026-05-01
confidence: low
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/id-integration/id-authentication/user-guides/id-authentication-process.md`, part of the Social Registry ID integration section.

## Summary

This page is a work-in-progress user guide describing how to perform ID authentication of an individual through the Social Registry (SR) module's individual registry. The procedure requires Registrar and Administrator access and involves navigating to the Individual tab, selecting a record, and triggering authentication via the IDs tab. Authentication delegates to eSignet, which captures biometrics and returns a response confirming whether the submitted ID matches the registry record.

## Key claims

- Performing ID authentication requires both Registrar and Administrator roles on the Social Registry module.
- The authentication flow is initiated from the IDs tab on an individual's record by clicking an "Authenticate" button.
- On clicking Authenticate, the UI presents a popup that redirects the user to eSignet to capture biometrics.
- eSignet performs the authentication and returns a response indicating whether the ID matched the current registry entry.
- The document is explicitly marked as a work in progress.

## Terminology introduced

- **ID authentication** — the process of verifying that an individual's presented identity credential matches their record in the Social Registry's individual registry.
- **eSignet** — the external identity provider component used for biometric capture and authentication; referenced as the redirect target for the authentication popup.
- **IDs tab** — a sub-tab on the individual record screen in Social Registry where authentication can be triggered.

## Cross-references

- Social Registry module (individual registry feature)
- eSignet (identity provider / biometric authentication service)
- OpenG2P ID integration feature set within Social Registry

## Notes for synthesis

- The document is marked "work in progress"; no detail is given about failure flows, error handling, or what happens if authentication fails beyond "verify whether the ID matched."
- No API or event information is provided — this is purely a UI walkthrough.
- The relationship between eSignet and other supported ID providers is not addressed; it is unclear whether eSignet is the only supported backend or one of several.
- The required roles (Registrar and Administrator) are stated as prerequisites but not explained — synthesis passes covering access control should note this dual-role requirement.
