---
title: "SPAR Integration for Account Info"
type: source
slug: source-gitbook-spar-integration-for-account-info
sources: [gitbook/products/registry/registry/social-registry/features/spar-integration-for-account-info.md]
related: []
tags: [spar, social-registry, financial-address, dbt, payment, odk]
created: 2026-05-01
updated: 2026-05-01
confidence: low
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/spar-integration-for-account-info.md`, describing the design intent for integrating the Social Registry (SR) with SPAR for financial address management.

## Summary

This document, marked Work In Progress, outlines the context, functional requirements, and initial design thoughts for how the Social Registry will push beneficiary financial addresses into SPAR. SPAR is expected to be present in every OpenG2P deployment involving payments, yet lacks an admin UI for direct back-end updates and has low self-service uptake from beneficiaries. The design proposes a recovery-proof background job in SR that synchronises financial address data into SPAR after data enters SR through any of four ingestion channels (ODK Central poll, Admin UI, Registration Portal, Self-Service Portal). Crucially, SR treats its local copy of financial address data as a channel input only, not as truth; all downstream references (g2p-bridge, UI lookups) must use SPAR lookup APIs. SR registers as an authorised SPAR partner using JWT verification.

## Key claims

- SPAR will be included in every OpenG2P deployment where payment is required.
- The financial address of beneficiaries must be pushed to SPAR before any transfer can occur.
- Beneficiary self-service for updating financial addresses is considered negligible in practice.
- SPAR does not yet have an admin UI for direct financial address updates by back-end users.
- Beneficiary data is collected via ODK forms through ODK Collect and imported into the Social Registry.
- Mobile money payments represent the majority of direct benefit transfers (DBT) in Africa.
- Financial addresses should be added to SPAR for data collected through both online and offline registration channels.
- Admin/back-end users must be able to update financial addresses in SPAR based on beneficiary amendment requests, via a UI.
- Payment mobile number may differ from the communication mobile number and must be collected separately during registration.
- Payment-related financial addresses (mobile number, email, account number) must be segregated from communication address data.
- Data ingestion into SR can occur through four channels: ODK Central poll (offline field agents), Odoo-based Admin UI (department users), Odoo-based Registration Portal (field agents/enumerators), and a FastAPI-based Self-Service Portal.
- A job in SR will be responsible for updating SPAR; this job must be recovery-proof with retry handling on failure.
- SR's copy of financial address data is not treated as the source of truth; SPAR lookup APIs are the authoritative source for downstream systems.
- SR will be registered as a SPAR partner and will use JWT for partner verification.
- User privileges within SR governing who may update financial information are SR's responsibility; SPAR treats any invocation from SR as coming from an authorised partner.
- The message queue mechanism between SR and SPAR (Odoo queue vs. Kafka) is undecided; FIFO ordering of updates to SPAR must be guaranteed.

## Terminology introduced

- **SPAR** — the financial address registry used within OpenG2P deployments to store and serve beneficiary financial addresses; referenced as a separate service that SR synchronises into.
- **Financial address** — a payment-reachable identifier for a beneficiary (mobile number, email address, or bank account number) distinct from communication address.
- **g2p-bridge** — an OpenG2P component that resolves financial addresses; expected to call SPAR lookup APIs rather than SR directly.
- **Recovery-proof job** — a background synchronisation job in SR that manages retries and ensures eventual consistency with SPAR.
- **ODK Central** — the server-side component of ODK used to receive form submissions from ODK Collect in the field.
- **Partner verification (JWT)** — the mechanism by which SPAR authorises SR as a trusted partner system.

## Cross-references

- Social Registry (SR) — the OpenG2P module that holds beneficiary data and drives SPAR synchronisation.
- SPAR — the financial address registry receiving updates from SR.
- g2p-bridge — downstream payment component expected to use SPAR lookup APIs.
- ODK Central / ODK Collect — offline data collection tooling feeding into SR.
- Odoo — platform underlying SR's Admin UI and Registration Portal.

## Notes for synthesis

- The document is explicitly marked "WORK IN PROGRESS"; all design decisions should be treated as provisional and not yet implemented.
- The choice of message queue technology between SR and SPAR (Odoo queue vs. Kafka) is explicitly unresolved.
- There is no mention of how conflicts or duplicates are handled when the same beneficiary's financial address arrives through multiple channels simultaneously.
- The source does not specify whether the SPAR lookup API calls from g2p-bridge are synchronous (at disbursement time) or cached; this ambiguity matters for performance design.
- No API contracts, data schemas, or timeline information are provided.
