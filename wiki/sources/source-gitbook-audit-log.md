---
title: "Audit Log — Social Registry Feature"
type: source
slug: source-gitbook-audit-log
sources: [gitbook/products/registry/registry/social-registry/features/audit-log.md]
related: []
tags: [audit, logging, social-registry, mosip, odoo, security]
created: 2026-05-01
updated: 2026-05-01
confidence: needs-review
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/audit-log.md`, part of the Social Registry product documentation under the Features section.

## Summary

This page describes the audit logging capabilities of the OpenG2P Social Registry. It distinguishes two tiers: basic Odoo-native event logging (login attempts, user account changes, and sensitive data access) and an advanced audit logging layer that is explicitly marked as a work in progress. The advanced layer proposes two levels of granularity and names MOSIP's Auditmanager service as the intended backend for audit storage and retrieval. The document is incomplete — the sentence describing the MOSIP integration is cut off mid-sentence and no implementation detail is provided.

## Key claims

- Audit logs in the Social Registry record login attempts (successful and failed), changes to user accounts, and access to sensitive data.
- Basic audit logging is provided by Odoo's built-in event logging.
- The advanced audit logging design is still a work in progress.
- Level 1 of advanced audit logging covers basic timestamps plus created-by and last-updated-by fields (priority P1).
- Level 2 of advanced audit logging covers detailed logging of every action.
- Audit logs must be retained for a long period per policy and be retrievable on demand.
- MOSIP's Auditmanager service is proposed as the audit backend for the advanced tier.

## Terminology introduced

- **Audit log** — a record of user and system events for monitoring and compliance in a system that stores sensitive data.
- **Level 1 audit** — basic timestamp plus created/updated user metadata; marked P1 priority.
- **Level 2 audit** — granular per-action logging.
- **Auditmanager** — MOSIP's service proposed for handling advanced audit logging in the Social Registry.

## Cross-references

- Odoo — the underlying platform providing basic audit logging.
- MOSIP Auditmanager — external service proposed for advanced audit logging integration.
- Social Registry — the OpenG2P module this feature belongs to.

## Notes for synthesis

The document is unfinished: the Design section ends mid-sentence ("It is proposed that MOSIP's Auditmanager service is used for auditin"). No API, schema, configuration, or retention policy is specified. The advanced audit logging feature cannot be treated as implemented or even fully designed based on this source alone. Any entity or concept page referencing audit logging in the Social Registry should flag this as aspirational until corroborated by a code-level or more complete source. The distinction between Odoo-native basic logging and the proposed MOSIP-backed advanced logging is load-bearing and should be preserved in synthesis.
