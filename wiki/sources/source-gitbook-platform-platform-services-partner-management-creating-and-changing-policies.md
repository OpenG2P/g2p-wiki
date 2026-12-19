---
title: Creating and Changing Policies (Partner Management)
type: source
slug: >-
  source-gitbook-platform-platform-services-partner-management-creating-and-changing-policies
sources:
  - >-
    gitbook/platform/platform-services/partner-management/creating-and-changing-policies.md
related: []
tags:
  - partner-management
  - access-policy
  - consent
  - registry
  - use-case
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: fa7b19a72a7955e7fe378e9686586e721f7c21a75a70a8dda343a5e788b8aaa3
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/creating-and-changing-policies
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/creating-and-changing-policies.md`, part of the Partner Management section under Platform Services.

## Summary

This page is a step-by-step operator guide for creating, editing, widening, and revoking access policies for partners in the Partner Management staff portal (role: `partner_manager`). It documents every policy field, which service enforces it, and what an empty value implies. Two policy types exist: scope policies (tied to a registry, defined by allowed scopes, purposes, and subject ID types) and use-case policies (tied to a named versioned use case on an Exchange). New policies and changes are submitted as requests that require approval before taking effect. The guide also covers the partner ID naming convention, the approval workflow, and how to verify that PM is serving the correct policy via its internal partner API.

## Key claims

- Partner Management IDs follow a deterministic naming rule: a partner ID is upper-cased, `-` replaced by `_`, and prefixed with `PARTNER_` (e.g. `bank-a` → `PARTNER_BANK_A`).
- The **Registry** field in a scope policy must exactly match the registry's **Consent Data Controller** setting; a mismatch causes every request to that registry to be denied silently (policy is never found).
- Allowed scopes, purposes, subject ID types, and signing algorithms are enforced at request time by the registry's Consent Manager; max consent validity and fetch-related fields are enforced by Consent Manager; data life and fetch frequency are recorded only (no module enforces them yet).
- A use-case policy requires only the use case identifier and signing algorithm; purposes are not needed because granting the use case grants its purpose.
- A policy with a pending change request shows "Change pending" and blocks further edits until that request is resolved (`PM-POLICY-409`); other policies on the same partner are not blocked.
- On approval, the proposed policy version becomes `active` and the previous version becomes `superseded`; on rejection, proposed versions become `rejected`.
- PM's internal partner API caches policies for up to one minute, so policy changes propagate to consuming modules within approximately one minute.
- If catalogue sources cannot be read, the form falls back to free text and the request carries a warning for the approver.
- The weakest consent proof is "assisted confirmation" (national-ID login plus one tick, no Consent Approver); it must be explicitly enabled per policy and is intended only for low-risk use cases.
- Partner-signed consents (partner collects consent in its own system and signs it) must be explicitly enabled per policy; when off, the Consent Manager refuses partner-signed consents.

## Terminology introduced

- **Scope policy** — a policy that grants a partner access to specific scopes of one registry, enforced by that registry's Consent Manager.
- **Use-case policy** — a policy that grants a partner access to one versioned use case on an Exchange (`name@major`), read by the Exchange's Composite.
- **Consent Data Controller** — a registry-level setting whose exact string value must be used as the Registry field in scope policies.
- **Allowed scopes** — the exhaustive set of scope IDs a partner may ever receive from a registry, regardless of what a consent requests.
- **Assisted confirmation** (scenario 0) — a consent collection mode where a partner's staff takes consent via the Partner Consent Portal using the person's national-ID login with no Consent Approver; the weakest proof level.
- **Partner-signed consent** — a consent collected and signed by the partner in its own trusted system, submitted with each data request rather than held by the Consent Manager.
- **PM-POLICY-404** — error code returned when no active policy exists for a partner/registry or partner/use-case combination.
- **PM-POLICY-409** — error code returned when a second policy change is attempted while a request for that policy is already pending.
- **`periodic` fetch type** — a policy setting that permits repeated data queries under a single consent, as opposed to `oneshot` (one query per consent).

## Cross-references

- Partner Management staff portal and its partner API
- Consent Manager (enforces scope, purpose, subject ID type, signing algorithm, and validity constraints)
- Exchange Composite (reads use-case policies and passes limits to the Exchange's Consent Manager)
- Master Data Service (provides `CONSENT_PURPOSE` and `SUBJECT_ID_TYPE` dataset checklists when configured)
- Farmer Registry and Crop Sown Registry (example registries with published data scopes)
- OpenAgriStack (example deployment with `FAYDA_FAN` and `FARMER_ID` subject ID types)
- Keycloak (issues tokens with `partner_manager` role for staff API access)
- Partner Management API Reference (bodies and error codes for `POST /partners/requests/onboarding`, `POST /partners/requests/policy`, `POST /partners/requests/{id}/approve`)
- Partner Management Integration page (caching behaviour, consuming access policies)
- Partner Management Functional Specifications page (access policy rules and catalogue sources)

## Notes for synthesis

- The "Enforced by" column is a valuable cross-cutting concern: it distinguishes fields that are actively enforced at runtime (by Consent Manager, Exchange Composite) from those that are "recorded only" for audit purposes — this distinction is easy to miss when reading individual module docs.
- The one-minute policy cache on the partner API is a potential source of confusion for operators debugging access denials immediately after a policy approval; worth surfacing in an entity page on Partner Management.
- The assisted-confirmation flag defaults to "on" for new policies (the guide says "untick it to require a signed form and an approver"), which is a non-obvious default that could lead to weaker-than-intended consent collection if operators don't notice it.
- The page references `functional-specifications.md#access-policies` and `functional-specifications.md#catalogue-sources` for policy rules and catalogue source behaviour respectively; those pages should be ingested to complete the entity picture.
