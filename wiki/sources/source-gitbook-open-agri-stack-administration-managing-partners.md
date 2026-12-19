---
title: 'OpenAgriStack: Managing Partners'
type: source
slug: source-gitbook-open-agri-stack-administration-managing-partners
sources:
  - gitbook/open-agri-stack/administration/managing-partners.md
related: []
tags:
  - open-agri-stack
  - partner-management
  - consent
  - keycloak
  - administration
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: dedf4682a438de56781f52c9cf760c10748457bc75e24c93cdaf7295bb12a92d
source_urls:
  - >-
    https://docs.openg2p.org/latest/open-agri-stack/administration/managing-partners
---
## Origin

GitBook page at `gitbook/open-agri-stack/administration/managing-partners.md` — the administration guide for onboarding and managing partners in the OpenAgriStack Exchange.

## Summary

Partner management in OpenAgriStack is centralised exclusively in the Exchange's Partner Management service (`https://partner-management.<Exchange's base domain>`); individual departments never onboard Exchange partners directly. A partner (a bank, insurer, or agritech firm) is onboarded with a public key and a per-use-case policy, assigned a canonical partner ID derived by upper-casing their own ID with a `PARTNER_` prefix. The lifecycle covers four states: onboarded, use-case-modified, disabled, and re-enabled, with every state change requiring an approval step (ideally from a different person than the requester in production). Partner staff who collect farmer consents in the Partner Consent Portal hold Keycloak accounts in the Exchange's `partner` realm, where a `partner_id` attribute links the account to the partner's signing identity.

## Key claims

- All partner decisions are made at the Exchange level; departments do not onboard Exchange partners.
- A partner's canonical ID is its own ID upper-cased with `PARTNER_` prefix (e.g., `bank-a` → `PARTNER_BANK_A`).
- Onboarding, key-change, and policy requests all require an approval step; production practice is to have a different person approve than the one who raised the request.
- Each use case the partner is granted gets its own policy entry; granting a use case automatically grants its associated purpose (no separate purpose grant needed).
- **May collect consents by assisted confirmation** is ticked by default on new policies (Scenario 0 — farmer confirms with "I agree" after national-ID login, consent is immediately active); pre-existing policies created before this default must be edited to enable it.
- Partner-signed consents are opt-in (`May present its own signed consents`); when enabled, the partner signs each consent with its registered key and includes it in the request (`message.consent_jws`); the Consent Manager verifies the signature but cannot verify that the farmer actually agreed — trust is delegated to the partner's own process.
- A misspelt use case name is silently accepted by Partner Management when it has no Composite use-case source to validate against; the resulting policy grants nothing and returns `403 partner_not_allowed` on use, with error code `PM-POLICY-400` only when a use-case list is available.
- Disabling a partner stops all services from serving it, but takes effect within approximately one minute for policy cache expiry and five minutes for key cache expiry.
- Disabling a partner does not delete recorded consents; they remain stored but can no longer be used.
- A partner that calls a registry directly bypasses Exchange-level disablement; it must also be disabled in that department's own Partner Management.
- Partner Consent Portal accounts are Keycloak accounts in the Exchange's `partner` realm; the `partner_id` attribute must hold the partner's signing-identity ID (`bank-a`, not `PARTNER_BANK_A`); a missing `partner_id` or wrong role lets the user log in but every request is refused.

## Terminology introduced

- **Partner**: a third-party organisation (bank, insurer, agritech) granted access to farmer data via OpenAgriStack.
- **Exchange**: the central OpenAgriStack deployment that manages cross-department partner access.
- **Use case**: a named access scope assigned to a partner via a policy entry (format: `name@major`, e.g. `loan-profile@1`).
- **Scenario 0**: a consent-collection mode where the farmer confirms directly in the Partner Consent Portal after national-ID login, without a separate Consent Approver step.
- **Partner Consent Portal**: a web portal (`https://partner-consent-portal.<Exchange domain>`) where partner staff collect farmer consents on behalf of the Exchange.
- **partner_id attribute**: a Keycloak user attribute that links a portal account to a partner's signing identity (uses the partner's own ID, not the `PARTNER_`-prefixed canonical ID).
- **PM-POLICY-400**: error code returned when a use case name submitted to Partner Management is not found in the Composite's use-case list.
- **partner_not_allowed**: the `403` error code the Composite returns when a partner requests a use case for which it has no valid policy.

## Cross-references

- OpenAgriStack (the broader stack this Exchange component belongs to)
- Partner Management service (platform service hosting the onboarding and policy workflows)
- Consent Manager (validates partner-signed consents and issues consent tokens)
- Composite service (enforces partner authorisation per use case; returns `partner_not_allowed`)
- Partner Consent Portal (front-end portal for partner staff to collect farmer consents)
- Keycloak (identity provider for the Exchange; `partner` realm holds portal staff accounts)
- Creating and Changing Policies (sibling documentation for the policy workflow detail)
- Disabling and Enabling a Partner (sibling documentation covering cache-expiry behaviour)
- Partner Integration Guide (partner-facing guide for fetching farmer data and building signed consents)

## Notes for synthesis

- The document references "Scenario 0" by name, implying at least one other scenario (likely where a Consent Approver is required). The other scenarios are not documented in this source; synthesis should check `collecting-a-consent.md` for the full scenario set.
- There is a deliberate asymmetry between the `partner_id` value used in Keycloak (`bank-a`) and the canonical Partner Management ID (`PARTNER_BANK_A`); this is a known footgun and worth flagging in any entity page covering Partner Management.
- Cache expiry times (≈1 min policies, ≈5 min keys) are operationally significant and should surface in deployment/operations documentation for the Exchange.
- The note that a partner calling a registry directly is not automatically blocked by Exchange-level disablement points to an architectural gap where department-level Partner Management and Exchange-level Partner Management can diverge; worth flagging in a concept or comparison page on the partner-authorisation architecture.
