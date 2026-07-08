---
title: 'Consent Management: Partner Policy Binding & Approval'
type: source
slug: source-gitbook-consent-management-design-partner-onboarding-and-policy
sources:
  - gitbook/consent-management/design/partner-onboarding-and-policy.md
related:
  - entity-awe
  - entity-farmer-registry
  - entity-partner-management
tags:
  - consent-management
  - partner-management
  - policy
  - approval-workflow
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: f7e1599b3fa0b26a43352e11bff822cfa83db5100f0e799b33c5056d7d00c8d0
source_urls:
  - >-
    https://docs.openg2p.org/latest/consent-management/design/partner-onboarding-and-policy
---
## Origin

GitBook page at `gitbook/consent-management/design/partner-onboarding-and-policy.md` — part of the Consent Manager design documentation covering how partners are bound to controllers and how data-share policies are modelled, versioned, and enforced.

## Summary

Inside the Consent Manager (CM), a partner is represented as a thin **policy binding** rather than a full identity record — partner identity, organisation lifecycle, and signing keys all live in the external Partner Management (PM) service as of 2026-07. A CM partner binding links a PM partner to a specific controller (e.g. farmer registry, social registry) and carries the **data-share policy** that acts as the ceiling on everything that partner may ever be granted. The policy is versioned and multi-dimensional, covering allowed data scopes, purposes, subject identifier types, signing algorithms, validity duration, fetch type, fetch frequency, and data retention. Policy changes that **widen** access require approval via the Approval Workflow Engine (AWE) and only take effect after approval; the prior active version remains in force during the approval window. Narrowing changes activate immediately. Policy evaluation is a deterministic, side-effect-free function producing a decision, effective data scopes (as the intersection of requested, consented, and policy-allowed), a reason code, and the policy version used.

## Key claims

- A CM `partner` row is a binding: a PM partner tied to one `controller_id`, plus its data-share policy. CM does not store partner public keys, JWKS URLs, or run onboarding flows — those belong to PM.
- One CM instance serves multiple controllers; the same PM partner may hold separate bindings per controller, each with its own independent policy.
- A consent issued for one controller module cannot authorise data from another — policy scoping is per `controller_id`.
- The policy is versioned; every consent decision records the `policy_version` it was evaluated against.
- Effective data scopes on any decision are `consent scope ∩ policy.allowed_data_scopes`; the policy is a hard ceiling regardless of what the subject consented to.
- Policy dimensions include: `allowed_data_scopes`, `allowed_purposes`, `allowed_subject_id_types`, `allowed_signing_algs`, `max_validity_duration`, `fetch_type` (`oneshot` or `periodic`/DEPA-style), `max_fetch_frequency`, and `data_life`.
- A widening policy change (larger allowed sets, longer durations, or the very first policy version) creates a new `pending` version and submits an AWE approval request; the prior `active` version stays in force until approval.
- A narrowing change, or any change when AWE is disabled, activates immediately.
- The verification hot path only ever uses the `active` policy version; a `pending` version never affects live decisions.
- Policy evaluation is deterministic and side-effect-free: `decide(consent_object, active_policy, request_context) → {decision, effective_data_scopes, reason_code, policy_version}`.
- Controllers may optionally define **consent templates** — named bundles of purpose + scopes + validity — to standardise common partnerships and provide subjects with predictable consent prompts.

## Terminology introduced

- **Policy binding** — a CM record linking a PM partner to a single controller, carrying the data-share policy; not an identity record.
- **Partner Management (PM) service** — external service owning partner identity, organisation lifecycle, and signing keys from 2026-07 onward.
- **`allowed_data_scopes`** — the maximal set of data fields/registers a partner may ever receive under a policy.
- **`fetch_type`** — policy field distinguishing `oneshot` from `periodic` (DEPA-style recurring) access.
- **`data_life`** — the retention duration a partner may keep fetched data after retrieval; recorded on the receipt artefact.
- **Approval Workflow Engine (AWE)** — shared, per-environment approval service that gates widening policy changes.
- **Widening change** — a policy edit that grants more access (larger allowed sets, longer durations, or first version); triggers AWE approval.
- **Narrowing change** — a policy edit that grants strictly less access; activates immediately without AWE.
- **Consent template** — an optional, controller-defined named bundle of purpose + scopes + validity that standardises common partner origination flows.

## Cross-references

- Partner Management (PM) service — external identity and key store for partners; CM resolves partners against PM
- Approval Workflow Engine (AWE) — shared approval service integrated by CM for widening policy changes
- Consent Manager (CM) — the module this policy binding lives within
- Verification & enforcement — the hot path that evaluates the active policy version
- Approval Workflow Integration page — documents the end-to-end approval flow, approver proxy/inbox model, and config keys
- Standards & best practices — documents consent templates

## Notes for synthesis

- The 2026-07 migration of partner identity/keys from CM to PM is a significant architectural shift; any entity page for CM should note that partner onboarding is explicitly **not** CM's responsibility.
- The distinction between `pending` and `active` policy versions is a load-bearing runtime invariant — the verification hot path must only use `active`. This should be captured in any state/lifecycle section for the CM entity.
- The deterministic `decide()` function signature is worth carrying into any flow or entity page that describes consent verification — it clarifies testability and auditability claims.
- The `fetch_type: periodic` / DEPA-style access pattern may warrant a concept page if recurring consent access appears elsewhere in the documentation.
- The per-`controller_id` scoping of bindings (same PM partner, multiple CM bindings) is non-obvious and important for implementers; it should surface in any CM entity page.
