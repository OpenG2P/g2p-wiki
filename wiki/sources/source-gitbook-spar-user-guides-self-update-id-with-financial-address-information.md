---
title: 'SPAR Self-Service UI: Link FA (Self Service) — Legacy User Guide'
type: source
slug: >-
  source-gitbook-spar-user-guides-self-update-id-with-financial-address-information
sources:
  - >-
    gitbook/spar/user-guides/self-update-id-with-financial-address-information.md
related: []
tags:
  - spar
  - financial-address
  - self-service
  - beneficiary
  - legacy
  - e-signet
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: af4e9b2917847f18a049bad33627e08ed51e75076de0f1c39e3dc4dd3c852976
source_urls:
  - >-
    https://docs.openg2p.org/products/spar/user-guides/self-update-id-with-financial-address-information
---
## Origin

GitBook page at `gitbook/spar/user-guides/self-update-id-with-financial-address-information.md` — part of the SPAR user guides section of the OpenG2P documentation.

## Summary

This document is a legacy step-by-step user guide for beneficiaries using the SPAR (Social Payments Account Registry) Self-Service UI to map their National ID to a financial address (bank account, mobile wallet, or email wallet). The guide is explicitly marked deprecated: the Self-Service UI was removed in SPAR v2.0, and self-update functionality is now delivered through the `openg2p-spar-bene-portal-api` (Beneficiary Portal API), which implementing organisations use as a backend for their own custom front-ends. The guide documents authentication via e-Signet (OTP, biometrics, or Inji Mobile App) and three financial-address linking modes, retained for historical reference.

## Key claims

- The SPAR Self-Service UI described in this guide was **removed in SPAR v2.0** and is therefore a legacy artefact.
- As of v2.0, beneficiary self-update is provided through the **Beneficiary Portal API** (`openg2p-spar-bene-portal-api`); implementing organisations build their own front-end on top of this API.
- The legacy UI authenticated beneficiaries via **e-Signet**, supporting four modes: OTP, biometrics, Inji Mobile App, and Inji Mobile App1.
- OTP login required a **VID (Virtual ID)** number; an OTP was then sent to the user's registered phone number.
- Three financial address types were supported for mapping to a National ID: **Bank** (bank name, branch, 10-digit account number), **Mobile Wallet** (wallet provider, 10-digit mobile number), and **Email Wallet** (wallet provider, email address).
- The UI offered a **language drop-down** to switch the interface language.

## Terminology introduced

- **Financial Address (FA)** — a structured pointer to a payment destination; in this context, a bank account, mobile wallet, or email wallet linked to a National ID.
- **VID (Virtual ID)** — a virtual identifier used during e-Signet OTP authentication, standing in for the full National ID.
- **e-Signet** — the authentication gateway used by SPAR's self-service flow to verify a beneficiary's identity before allowing financial address updates.
- **Inji Mobile App** — a mobile-based authentication option supported by e-Signet.
- **Beneficiary Portal API** (`openg2p-spar-bene-portal-api`) — the replacement service for self-update functionality introduced after the legacy Self-Service UI was removed.

## Cross-references

- SPAR (Social Payments Account Registry) — the OpenG2P module this guide pertains to.
- e-Signet — external authentication service integrated for National ID verification.
- `openg2p-spar-bene-portal-api` — the replacement backend for beneficiary self-update flows post-SPAR v2.0.
- National ID — the government-issued identifier being mapped to financial addresses.

## Notes for synthesis

- The guide is marked with an explicit deprecation warning: **the described UI no longer ships with SPAR**. Any entity page for SPAR should note this and point to `openg2p-spar-bene-portal-api` as the current path for beneficiary self-service.
- The document does not describe the Beneficiary Portal API itself — only acknowledges its existence as the replacement. The synthesis pass should locate separate documentation for `openg2p-spar-bene-portal-api` to characterise the current self-update surface.
- The three FA types (bank, mobile wallet, email wallet) are consistent with SPAR's core purpose and should be reflected in entity-level documentation of supported financial address kinds.
- Screenshots are referenced but not meaningful for synthesis; they confirm UI flow order only.
