---
title: VC Issuance Local Developer Trial
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-local-setup
sources:
  - gitbook/platform/platform-services/vc-issuance/local-setup.md
related: []
tags:
  - vc-issuance
  - inji-certify
  - openid4vci
  - agent-portal-api
  - verifiable-credentials
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 27423d200e23b9b19cbb1c1d64240bc218c5d521774068103829ea34d7f91f2b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/local-setup
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/local-setup.md`, recording a verified local run of the Phase-1 VC issuance and signing chain using Inji Certify 0.14.0.

## Summary

This page documents a working, verified local end-to-end run of the OpenG2P VC issuance push flow. The Agent Portal API reads a registrant's claims from the OpenG2P Registry via a read-only `beneficiary_vc_view`, pushes them to Inji Certify using the pre-authorized-code OpenID4VCI variant, and receives an Ed25519-signed `OpenG2PBeneficiaryCredential` that is rendered into a printable PDF with an embedded QR. The source explicitly flags that this trial predates the current Phase-1 design: it looks up the beneficiary by phone number and performs no authentication, whereas Phase-1 now resolves via national ID → `foundational_id` → `internal_record_id` and requires both agent login and beneficiary eSignet authentication. The trial establishes that Certify can function as its own authorization server (pre-authorized-code, no eSignet dependency) and that the built-in `PreAuthDataProviderPlugin` makes Certify fully decoupled from the Registry.

## Key claims

- The issuance push flow is a standard 4-step OpenID4VCI sequence against Inji Certify: `POST /pre-authorized-data`, `GET /credential-offer-data/{offer_id}`, `POST /oauth/token`, `POST /issuance/credential`.
- The `PreAuthDataProviderPlugin` is a built-in Certify plugin (no custom jar required); it makes the pushed claims the credential subject, so Certify needs no direct Registry access.
- Certify must be configured as its own authorization server (`authn.issuer-uri`, `jwk-set-uri`, `allowed-audiences`, and `oauth.issuer` all pointing at itself) to support the pre-authorized-code flow without eSignet.
- The stock Certify quickstart config omits `credentialOfferCache` from `mosip.certify.cache.names`; this must be added for the offer endpoint to function.
- The `OpenG2PBeneficiaryCredential` type carries three fields (`functionalRecordId`, `fullName`, `dateOfBirth`), uses an inline JSON-LD `@context` (no external context hosting needed), and is signed with Ed25519.
- Only the Agent Portal API reads `beneficiary_vc_view`; Certify is fully decoupled from the Registry.
- The QR in the local trial embeds the full gzip+base64url-encoded signed VC; Phase-1 production switches to Certify's compact signed QR via `qr_settings` / `qr_signature_algo`.
- The issuer DID in the local trial is a placeholder `did:web:…`; third-party verifiability requires the DID to be hosted at a resolvable URL.
- The local `.p12` keystore must be persisted on durable storage; regenerating it invalidates previously issued credentials.
- On Apple Silicon / Colima the Certify image is amd64-only and requires `DOCKER_DEFAULT_PLATFORM=linux/amd64`.
- Runnable artifacts (Certify compose config, `issue_vc.py`, sample PDF, Helm chart, Phase-2 pull connector) live in the `verifiable-credentials` repository; the `agent-portal-api` service lives in the Registry Platform repository.

## Terminology introduced

- **pre-authorized-code flow** — OpenID4VCI grant variant where claims are pushed by the issuer backend rather than pulled after citizen authentication; used here to avoid eSignet in the local trial.
- **PreAuthDataProviderPlugin** — built-in Inji Certify plugin that uses pushed claims as the credential subject without any Registry access.
- **OpenG2PBeneficiaryCredential** — the credential type defined for OpenG2P beneficiaries: three-field (functionalRecordId, fullName, dateOfBirth), Ed25519-signed, with inline JSON-LD context.
- **beneficiary_vc_view** — a read-only database view in the OpenG2P Registry that exposes the fields needed for VC issuance; current design keys on `internal_record_id`.
- **CertifyIssuanceService** — the Agent Portal API service class that executes all four OpenID4VCI steps including proof-of-possession JWT construction.
- **compact signed QR** — Certify's production QR mode (`qr_settings` / `qr_signature_algo`) that produces a smaller QR than embedding the full signed VC.
- **`tx_code`** — transaction code passed alongside the pre-authorized grant in the token request, part of the OpenID4VCI pre-auth flow.

## Cross-references

- Inji Certify (version 0.14.0)
- OpenG2P Registry (Registry Platform repository)
- Agent Portal API (`agent-portal-api` FastAPI service)
- Phase-1 Paper Credential design (referenced as the authoritative current design, superseding this trial)
- eSignet (the beneficiary authentication component required in Phase-1 but absent in this trial)
- OpenID4VCI (the credential issuance protocol implemented)
- `verifiable-credentials` repository (holds runnable artifacts)
- Deployment page for the VC issuance component

## Notes for synthesis

- This page explicitly declares itself a **partial, pre-Phase-1 record** — it covers only the issuance and signing sub-flow, not the full Phase-1 authentication and identity-resolution chain. Entity or concept pages about VC issuance must distinguish between what this trial proves (signing chain works end-to-end on stock Certify) and what Phase-1 adds (national-ID resolution, agent realm login, eSignet beneficiary auth).
- The `agent-portal-api` private packages (`openg2p-registry-core`, `openg2p-registry-extensions`) are not on PyPI; the local trial drove the service classes directly. This is a notable deployment constraint worth capturing in any entity page for the Agent Portal API.
- The view-keying change (phone → `internal_record_id`) noted in the source indicates `beneficiary_vc_view` schema has evolved; the synthesis pass should verify which version current raw sources describe.
