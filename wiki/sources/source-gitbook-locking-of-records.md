---
title: Locking of Records — Social Registry
type: source
slug: source-gitbook-locking-of-records
sources: [gitbook/products/registry/registry/social-registry/features/locking-of-records.md]
related: []
tags: [social-registry, data-integrity, lock-unlock, records-management, audit-log]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/locking-of-records.md`, part of the Social Registry features documentation.

## Summary

The Social Registry enforces a record-locking mechanism to protect data integrity across large volumes of registrant data. When records are loaded into SR and SPP, an edit limit is imposed: each record may be edited only once, after which the Lock feature disables further modification. Unlocking requires a formal request-and-approval flow involving an Admin who validates the reason before granting access. The system also provides push and email notifications to users when records require updates, and a Log feature tracks the full lifecycle of lock/unlock activity.

## Key claims

- The Social Registry stores large volumes of data and uses locking to prevent uncontrolled or repeated edits.
- When records are loaded on SR and SPP, the system sets a limit allowing each record to be edited only once.
- After one edit, the Lock feature disables the record from further editing.
- Unlocking requires the user to submit a request with a valid reason to an Admin who holds lock/unlock permissions.
- The Admin validates the reason and either approves (allowing edits) or rejects (record remains locked) the unlock request.
- On record updates, the Admin sends both a push notification and an email notification to the user; the email specifies which record needs editing.
- The Log feature records: unlock requests made, edited record details, notifications sent, and approved/rejected request outcomes.

## Terminology introduced

- **Lock** — a state applied to a record after its single permitted edit, preventing further modification without Admin approval.
- **Unlock** — the Admin-approved reversal of the Lock state, enabling a user to make another edit.
- **SPP** — referenced alongside Social Registry as a platform where records are loaded and the edit limit applies; not defined further in this source.
- **Log** — an audit trail within the Social Registry capturing the status history of record lock/unlock activity.

## Cross-references

- Social Registry (SR) — the primary system described.
- SPP (Social Protection Platform) — mentioned as a co-platform where the edit-once limit is enforced; relationship to SR not explained here.

## Notes for synthesis

- **SPP** is used without definition. It likely refers to the broader Social Protection Platform, but the source does not clarify whether SPP and SR share a record store or synchronise separately.
- The "edit only once" rule is presented as an absolute limit set at load time, but no source explains what constitutes an "edit" (field-level vs. record-level) or how the counter resets after an approved unlock.
- The notification section says "Admin will send" notifications, leaving it ambiguous whether this is a manual Admin action or a system-triggered automated notification.
- No API or UI entry points for the lock/unlock request flow are described; entity synthesis will need to source these from repository or OpenAPI materials.
