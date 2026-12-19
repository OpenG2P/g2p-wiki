---
title: 'Open Agri Stack Administration: Collecting a Consent'
type: source
slug: source-gitbook-open-agri-stack-administration-collecting-a-consent
sources:
  - gitbook/open-agri-stack/administration/collecting-a-consent.md
related: []
tags:
  - consent
  - open-agri-stack
  - administration
  - partner-portal
  - eSignet
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 43010b543cfcacef4fb7d6e2a84246fd8878361e6fe10fe9c6e759fb2e832987
source_urls:
  - >-
    https://docs.openg2p.org/latest/open-agri-stack/administration/collecting-a-consent
---
## Origin

GitBook page at `gitbook/open-agri-stack/administration/collecting-a-consent.md`, part of the Open Agri Stack administration section.

## Summary

This page describes the operational procedure for recording a farmer's consent in the Open Agri Stack Exchange's Consent Manager. Consent is created from a template tied to a partner's use case, collected in person by partner staff using the farmer's national-ID login and a signed paper form. Two collection scenarios exist: without an approver (consent goes active immediately when the farmer ticks agreement, available only when the partner policy permits assisted confirmation) and with an approver (consent remains pending verification until a Consent Approver reviews and approves it in the CM console). Once a consent is active, the partner can query the Composite for that farmer without attaching a consent on each request — the most recent active consent for the farmer and purpose is used automatically.

## Key claims

- Consent collection requires the partner to be onboarded with a policy for the use case and a Partner Consent Portal account for the collecting staff member.
- The farmer is identified by national ID as the subject; the portal offers no other subject ID type because the national-ID eSignet login could not match a different identifier.
- A signed paper form must be scanned or photographed and uploaded as evidence in every collection scenario.
- The farmer must tick the "I agree" statement within 10 minutes of the national-ID login for the without-approver path.
- In the without-approver scenario the paper form is not checked by anyone; it is retained as evidence and can be used if the farmer later disputes the consent (which is then revoked and marked disputed).
- In the with-approver scenario (scenario 1), a Consent Approver reviews the request and scanned form in the CM console (`https://consent-manager.<Exchange domain>`) before the consent becomes active.
- Once active, the partner's queries for any use case matching the template's purpose use the most recent active consent for that farmer automatically, without sending a consent on each request.

## Terminology introduced

- **Consent template** — a use case granted to a partner; the template is selected when creating a new consent and determines the purpose and optional/required scopes.
- **Partner Consent Portal** — the web interface (`https://partner-consent-portal.<Exchange domain>`) used by partner staff to record and view consents.
- **Consent Approver** — an Exchange role that reviews pending consent requests in the CM console and approves or rejects them.
- **Assisted confirmation** — a policy flag (`May collect consents by assisted confirmation`) on a partner's use case that enables the without-approver collection path.
- **Pending verification** — the state of a consent request after submission in the with-approver path, before a Consent Approver acts.
- **Farmer ID** — a secondary identifier (e.g., `FR-0007`) recorded alongside the national ID during consent collection; distinct from the national ID used as the consent subject.

## Cross-references

- Consent Manager (the Exchange's CM console)
- Partner Consent Portal
- eSignet (national-ID login provider used during farmer authentication)
- Open Agri Stack Exchange
- Composite (queried by the partner once consent is active)
- Managing Partners administration page (partner onboarding, policy assignment, portal account creation)
- Consent architecture page (`open-agri-stack/architecture/consent.md`)
- Consent collection design page (`consent-management/design/consent-collection.md`)
- Testing guide (`open-agri-stack/deployment/testing.md`)

## Notes for synthesis

- The page cross-references `consent-management/design/consent-collection.md` for deeper explanation of how the subject's recourse (revoke + mark disputed) works; entity pages for Consent Manager should capture that lifecycle detail.
- The 10-minute window for the farmer's agreement tick is a notable time constraint on the without-approver path — worth surfacing in any state-machine or lifecycle description of the consent entity.
- The page does not describe what happens if the Consent Approver rejects rather than approves a request; that gap may be covered in the design docs.
