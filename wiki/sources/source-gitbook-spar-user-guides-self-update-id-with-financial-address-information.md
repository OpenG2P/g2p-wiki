---
title: 'SPAR Self-Service UI: Link Financial Address (Legacy Guide)'
type: source
slug: >-
  source-gitbook-spar-user-guides-self-update-id-with-financial-address-information
sources:
  - >-
    gitbook/spar/user-guides/self-update-id-with-financial-address-information.md
related:
  - entity-spar
tags:
  - spar
  - self-service
  - financial-address
  - legacy
  - user-guide
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 227417b606cf665778f97c01024dbc7e0428cc7e6d9bd7a86cdc4d59b695770b
source_urls:
  - >-
    https://docs.openg2p.org/latest/spar/user-guides/self-update-id-with-financial-address-information
---
## Origin

GitBook page at `gitbook/spar/user-guides/self-update-id-with-financial-address-information.md`, part of the SPAR user guides section.

## Summary

This document is a legacy step-by-step user guide for the SPAR (Social Payments Account Registry) Self-Service UI, which allowed beneficiaries to log in via eSignet and link their National ID to a financial address — either a bank account, mobile wallet, or email wallet. The guide is explicitly marked as describing a removed feature: the Self-Service UI was removed in SPAR v2.0. Beneficiary self-update is now delivered through the `openg2p-spar-bene-portal-api`, on top of which implementing organizations build their own front-end. The screens and flows described are retained for historical reference only.

## Key claims

- The SPAR Self-Service UI was a beneficiary-facing portal that is no longer shipped as of SPAR v2.0.
- In the legacy UI, beneficiaries authenticated via eSignet using one of four modes: OTP, Biometrics, Inji Mobile App, or Inji Mobile App1.
- The OTP login flow required entry of a VID (Virtual ID) to receive an OTP on a registered phone number, followed by OTP verification.
- After login, beneficiaries could link their National ID to three types of financial addresses: bank account (requiring bank, branch, and 10-digit account number), mobile wallet (requiring wallet provider and 10-digit mobile number), or email wallet (requiring wallet provider and email address).
- The replacement for the removed Self-Service UI is the Beneficiary Portal API (`openg2p-spar-bene-portal-api`), which provides the backend for implementing organizations to build their own beneficiary-facing front-ends.

## Terminology introduced

- **SPAR (Social Payments Account Registry)** — the OpenG2P system that maps national IDs to financial addresses.
- **Financial address** — the target payment destination; can be a bank account, mobile wallet, or email wallet.
- **VID (Virtual ID)** — the identifier entered during OTP-based eSignet login.
- **eSignet** — the authentication provider used for beneficiary login in the legacy Self-Service UI.
- **Beneficiary Portal API** (`openg2p-spar-bene-portal-api`) — the replacement service introduced in SPAR v2.0 that provides the backend for custom beneficiary self-update front-ends.

## Cross-references

- SPAR (Social Payments Account Registry)
- eSignet (authentication provider)
- Beneficiary Portal API (`openg2p-spar-bene-portal-api`)
- Inji Mobile App (authentication mode option)

## Notes for synthesis

- This guide explicitly documents a removed feature (Self-Service UI deprecated in SPAR v2.0); entity pages for SPAR should note this deprecation and reference the Beneficiary Portal API as the current approach.
- The guide references a live URL (`https://spar.explore.openg2p.net/selfservice/en/login`) that may no longer be active since the UI was removed.
- The success message for Mobile Wallet tab incorrectly states "Your National ID is successfully mapped to the bank account" — this appears to be a copy-paste error in the original source and does not reflect intended behavior.
