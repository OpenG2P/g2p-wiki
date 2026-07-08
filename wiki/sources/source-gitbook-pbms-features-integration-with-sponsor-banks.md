---
title: Integration with Sponsor Banks
type: source
slug: source-gitbook-pbms-features-integration-with-sponsor-banks
sources:
  - gitbook/pbms/features/integration-with-sponsor-banks.md
related:
  - entity-pbms
tags:
  - pbms
  - payments
  - cash-transfers
  - banking
  - integration
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: low
source_hash: ad3d3eeda078b60717b2706878b2eb132a199729fdead3949bcdcad30d283ee6
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/features/integration-with-sponsor-banks'
---
## Origin

GitBook page at `gitbook/pbms/features/integration-with-sponsor-banks.md`, part of the PBMS features documentation.

## Summary

PBMS (Payment and Beneficiary Management System) supports direct integration with sponsor banks to automate payment instruction delivery for cash transfer programs. The integration is configurable and can be extended via extension packs, allowing implementation teams to adapt the bank integration interface to different banking systems and local practices.

## Key claims

- PBMS can be configured to send payment instructions directly to sponsor banks for cash transfer programs.
- The integration is designed to streamline and automate payments.
- PBMS provides extension packs that allow implementation teams to customize the bank integration interface.
- The customization mechanism makes the integration adaptable to different banking systems and practices.

## Terminology introduced

- **Sponsor banks** — banks that receive payment instructions from PBMS to disburse funds to beneficiaries in cash transfer programs.
- **Extension packs** — customization packages provided by PBMS to allow teams to adapt the bank integration interface.

## Cross-references

- PBMS (Payment and Beneficiary Management System)
- Cash transfer programs

## Notes for synthesis

The source is very sparse — a single short paragraph. It establishes that bank integration exists and is extensible, but gives no detail on the protocol (API, file-based, SWIFT, etc.), which specific banks are supported, or how extension packs are structured. The entity synthesis pass should seek richer sources (OpenAPI specs, code, or additional docs) before making confident claims about the integration mechanism.
