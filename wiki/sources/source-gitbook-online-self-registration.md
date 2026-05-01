---
title: "Online Self Registration — Social Registry Self Service Registration Portal"
type: source
slug: source-gitbook-online-self-registration
sources: [gitbook/products/registry/registry/social-registry/features/online-self-registration.md]
related: []
tags: [social-registry, self-registration, portal, oidc, form-io, beneficiary]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/social-registry/features/online-self-registration.md`, describing the Social Registry Self Service Registration Portal (SR-SSRP) feature.

## Summary

The Social Registry Self Service Registration Portal (SR-SSRP) is a digital platform enabling citizens to independently access and manage their social registry profiles without requiring in-person administrative interaction. It integrates with OpenID Connect providers (including eSignet) for authentication, uses Form.io for dynamic form management, and exposes profile and household management capabilities. The architecture is designed around a shared base component layer — originally derived from the Beneficiary Portal — that separates login and form services (shared) from program services (Beneficiary Portal only) and profile/household services (SR-SSRP only). Development is phased across three releases, with Phase 1 covering login, profile updates, and household management.

## Key claims

- SR-SSRP integrates with any OpenID Connect (OIDC) client; eSignet is the named existing integration.
- Administrators can design multiple forms tailored to different social programs using Form.io.
- Users can update profile information, add/update household and family details, upload documents, and perform periodic liveliness checks via ID integration.
- The portal sends automated notifications and alerts regarding application status, deadlines, and updates.
- The architecture separates a shared Base Portal (login services, form services) from the Beneficiary Portal (program services) and SR-SSRP (profile services, household services).
- The Beneficiary Portal and SR-SSRP share a common code base to ensure reusability and a uniform user experience.
- SR-SSRP reduces dependency on government-initiated data collection by allowing beneficiaries to self-update at any time.
- Phase 1 deliverables: OIDC login, profile update, add/update household members, reference UI. Phase 2: survey/program forms, notifications, document management, liveliness check. Phase 3: discovery service.
- The API-based design facilitates scaling to accommodate growing user numbers.

## Terminology introduced

- **SR-SSRP** — Social Registry Self Service Registration Portal; the self-service citizen-facing portal for the Social Registry.
- **Base Portal** — the shared architectural layer providing login services and form services reusable across both the Beneficiary Portal and SR-SSRP.
- **Liveliness Check** — a periodic verification step performed through ID integration to confirm a beneficiary's current status.
- **eSignet** — an OIDC-compatible identity provider referenced as the existing integration partner for SR-SSRP authentication.
- **Form.io** — the form management and rendering library used by both the Beneficiary Portal and SR-SSRP for dynamic data collection forms.

## Cross-references

- Social Registry (the parent module this portal belongs to)
- Beneficiary Portal (PBMS) — shares base components and common code base with SR-SSRP
- eSignet — external OIDC identity provider integrated for login
- Keycloak — mentioned as an alternative OIDC identity provider option
- OpenID Connect (OIDC) — authentication standard used for user login
- Form.io — form management platform used for socio-economic data collection
- PBMS (Programme and Beneficiary Management System) — the Beneficiary Portal originates from this system

## Notes for synthesis

- Phase status column in the development phase table is blank; no completion status is recorded for any phase. The synthesis pass cannot determine which phases are complete versus planned.
- The Miro board embeds (workflow diagram, API design chart) are referenced but not readable as text; visual architecture details are not capturable from this source alone.
- The Jira ticket SR-134 is referenced but its content is not available here.
- The source does not specify which repository or codebase hosts the SR-SSRP implementation; the entity synthesis pass should resolve this from repo sources.
