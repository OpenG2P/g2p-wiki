---
title: Disabling and Enabling a Partner (Partner Management Staff Portal)
type: source
slug: >-
  source-gitbook-platform-platform-services-partner-management-disabling-a-partner
sources:
  - gitbook/platform/platform-services/partner-management/disabling-a-partner.md
related: []
tags:
  - partner-management
  - partner-status
  - disable
  - enable
  - staff-portal
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 97e86a6bf55af9f46f89811c58e53ff1ad582dbd4ebf944999006036b63b796a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/disabling-a-partner
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/disabling-a-partner.md`, part of the Partner Management section of the OpenG2P platform services documentation.

## Summary

This source describes how a user with the `partner_manager` role disables and re-enables a partner in the Partner Management staff portal. Disabling a partner sets its status to `disabled` and causes the partner's key and policy APIs to return "not found", which propagates to all dependent services refusing the partner's requests once their caches expire (within about a minute for policies, five minutes for keys, or up to a six-hour hard TTL if Partner Management is unreachable). The partner's keys, policies, and audit history are preserved — Partner Management never deletes a partner. Re-enabling restores the `active` status and services resume accepting the partner once caches refresh. Both actions are also available via staff API endpoints using a `partner_manager`-scoped token.

## Key claims

- Disabling a partner sets its status to `disabled`; no data is deleted — keys, policies, and history are preserved.
- The disable/enable actions are recorded in the partner's History as `partner.disabled` and `partner.enabled` audit events.
- After disabling, the partner's key and policy APIs respond "not found", identical to the response for an unknown partner.
- Cache expiry governs when downstream services stop accepting a disabled partner: approximately one minute for policies, five minutes for keys, or up to a six-hour hard TTL when Partner Management is unreachable.
- To restrict a single use case or registry rather than the whole partner, revoke a specific policy instead of disabling the partner.
- Staff API endpoints `POST /partners/{partner_id}/disable` and `POST /partners/{partner_id}/enable` expose the same operations programmatically.
- Partner Management never deletes a partner so that its history and the decisions made with it remain traceable.

## Terminology introduced

- **partner_manager** — the staff portal role required to disable or enable a partner.
- `partner.disabled` / `partner.enabled` — audit event names recorded in a partner's History when it is disabled or re-enabled.
- **hard TTL** — maximum cache lifetime (six hours by default) used when Partner Management itself is unreachable, bounding the worst-case propagation delay for a disable action.

## Cross-references

- Partner Management staff portal (at `https://partner-management.<base domain>`)
- Partner status reference page (functional-specifications — Partner status section)
- Creating and Changing Policies (policy revocation as an alternative to partner disabling)
- Partner Management Integration guide (cache TTL details and policy consumption)
- Partner Management API Reference (staff API endpoints)

## Notes for synthesis

- The cache propagation delay (up to 6 hours hard TTL) is a notable operational constraint that entity pages covering Partner Management or downstream consent/data-release services should capture.
- The "never deletes a partner" invariant is a deliberate design choice worth surfacing in an entity page's Rationale section.
- The source links to `integration.md#6-consuming-access-policies` and `creating-and-changing-policies.md` — those pages may contain additional claims relevant to cache behaviour and policy lifecycle.
