---
title: Notification Workflows and Payloads
type: source
slug: source-gitbook-platform-platform-services-notifications-workflows-and-payloads
sources:
  - gitbook/platform/platform-services/notifications/workflows-and-payloads.md
related: []
tags:
  - notifications
  - workflows
  - payloads
  - registry
  - awe
  - novu
  - change-request
  - intake-form
  - export
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 2a0124a961cdfcdd8193049e230bcc1896b6b5bb5f44c640ddc9d6f91fa958f4
source_urls:
  - https://docs.openg2p.org/platform/platform-services/notifications/workflows-and-payloads
---
## Origin

GitBook page at `platform/platform-services/notifications/workflows-and-payloads.md` in the OpenG2P documentation repository, describing all 16 notification workflows, their audience and channel assignments, copy templates, and full payload field catalogs.

## Summary

The platform defines 16 notification workflows split evenly between Registry (8) and AWE (8). Registry workflows notify registrants (Email + SMS) for change-request and intake-form lifecycle events, and notify staff (In-app + Email) for register export completion or failure. AWE workflows notify staff (In-app + Email, with one In-app-only exception) for approval lifecycle events such as stage start, task reassignment, escalation, expiry, and request resolution. Each workflow is identified by a dotted event key (e.g., `change_request.created`) that maps to a Novu workflow id, and templates read fields from a structured payload using `{{payload.field}}` syntax. The source fully catalogs every payload field for each workflow type — change request, intake form, export, and AWE — including fields that are defined in the catalog but not yet populated by the current implementation. Registrant-facing copy uses human-friendly fields (`record_name`, `register_subject`) and never exposes internal ids; staff-facing copy follows the same principle with `stage_name`, `policy_name`, and display names.

## Key claims

- There are exactly 16 notification workflows: 8 belong to Registry, 8 to AWE.
- Event keys are dotted strings; `NOTIFICATION_WORKFLOWS` maps each key to a Novu workflow id where `.` and `_` are replaced by `-`.
- Registrant contact (email/phone) is resolved via `resolve_registrant_contact`, which calls the register's domain service; Household overrides `resolve_contact` to find the household head's contact via the Individual domain service.
- If `has_channel()` returns false (no email or phone), the registrant send is skipped silently; Intake can still notify by scanning section records on the submission.
- Registry sends notifications after commit; a failed send is logged but does not fail the business action.
- AWE uses a collect/flush/discard pattern: `collect()` runs inside the engine transaction, `flush()` sends after commit, `discard()` drops intents on rollback.
- The webhook reject path sets `remarks` but does not copy a reason into `rejection_reason`; the direct `reject_change_request` API does set `rejection_reason`.
- `staff_portal_base_url` is derived from `NOTIFICATION_STAFF_PORTAL_BASE_URL` with one trailing slash removed; it is set on export payloads and all AWE payloads, but not on change-request or intake payloads.
- AWE button links use `task_path` and `tasks_list_path`; task path for change requests is `/tasks/change-request/{artifact_id}`, for intake forms is `/tasks/intake-form/{mnemonic}/{artifact_id}`.
- `requester_name`, `actor_name`, `reassigned_from_name`, `skipped_assignee_names`, `decision_id`, and `decision_comment` are defined in the AWE payload catalog but are not yet populated by the current `flush()` implementation; templates fall back to username fields.
- `register_subject` and `application_reference` in AWE payloads are only set when the caller stamped them on `ApprovalRequest.context`.
- AWE engine events that do NOT trigger notifications: `request_created`, `stage_skipped`, plain `stage_completed`, and observer events.
- The `stage_quorum_skipped` workflow sends In-app only — no email, no SMS.
- Export completed email includes a presigned download URL (`file_presigned_url`) and expiry time (`file_url_expires_at`).

## Terminology introduced

- **Event key** — dotted string identifier for a notification trigger (e.g., `change_request.created`).
- **`NOTIFICATION_WORKFLOWS`** — environment/config binding that maps event keys to Novu workflow ids.
- **`resolve_registrant_contact`** — helper that loads registrant email/phone by calling the register's domain service.
- **`RegistrantContact`** — data structure returned by `resolve_contact`, carrying `person_id`, `email`, `phone`, `name`.
- **`has_channel()`** — predicate on `RegistrantContact` that returns false when both email and phone are absent.
- **`collect()` / `flush()` / `discard()`** — AWE notification lifecycle methods mirroring the engine transaction lifecycle.
- **`change_request_payload`** — builder function that constructs the full change-request notification payload.
- **`intake_form_submission_payload`** — builder function that constructs the full intake-form notification payload.
- **`register_export_payload`** — builder function that constructs the export notification payload.
- **`artifact_type`** — AWE field distinguishing `registry.change_request` from `registry.intake_form`.
- **`artifact_type_label`** — human-readable version: "Change request" or "Intake form".
- **`stage_mode`** / **`stage_mode_value`** — AWE stage decision mode and its parameter.
- **`on_breach`** / **`on_empty`** — AWE stage SLA breach and empty-approver handling strategies.
- **`application_reference`** — public-facing reference number for intake form submissions, surfaced in registrant copy.

## Cross-references

- Registry (registry-platform, openg2p-registry-core) — source of Registry notification logic and `notification.py` helper.
- AWE (Approval Workflow Engine) — source of AWE notification logic and the collect/flush/discard pattern.
- National Social Registry (NSR) — provides the household domain service override for `resolve_contact`.
- Novu — notification provider; workflow ids, channel routing, and email/SMS provider configuration handled via Novu.
- Staff Portal — UI origin for button links in export and AWE notifications.
- Intake form module — triggers `intake_form.*` events; Intake submission scanning for email/phone when domain service returns nothing.
- Change request module — triggers `change_request.*` events.
- Keycloak — referenced as the source for display names that `flush()` does not yet look up for actor fields.

## Notes for synthesis

- The payload catalogs are comprehensive but include several fields not yet implemented (`requester_name`, `actor_name`, `decision_id`, `decision_comment`, etc.). Any entity page on AWE notifications must surface this known gap prominently to avoid giving implementers false confidence in template variables.
- The distinction between the webhook reject path (sets `remarks`, not `rejection_reason`) and the direct API path (sets `rejection_reason`) is a subtle correctness issue that an implementer could easily miss; it warrants explicit capture in an entity or concept page.
- The source cross-references two sibling pages — `implementing.md` (how to add a send) and `novu.md` (workflow seeding and email/SMS provider setup) — which should be ingested to complete the notifications coverage.
- `staff_portal_base_url` is inconsistently populated: present on export and AWE payloads, absent on change-request and intake payloads. The source states this explicitly for export but does not explain the absence for change-request/intake. This may be intentional (registrant notifications don't need a staff link) but is worth flagging.
- The source says "Python does not render the copy" — meaning the copy described is template markup for Novu, not Python string formatting. This is non-obvious and relevant to anyone debugging notification content.

## Links in the source

- [resolve_registrant_contact](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/helpers/registrant_contact.py)
- [G2PRegisterDomainService](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_register_domain_service.py)
- [NSR household domain service](https://github.com/OpenG2P/national-social-registry/blob/develop/nsr-extension/src/openg2p_registry_nsr_extension/register_domain/services/g2p_register_domain_service_household.py)
- [notification.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/helpers/notification.py)
- [awe/src/awe/services/notification.py](https://github.com/OpenG2P/awe/blob/develop/src/awe/services/notification.py)
