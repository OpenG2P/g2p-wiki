---
title: MDS Change Control and Approvals
type: source
slug: source-gitbook-platform-platform-services-master-data-service-change-control
sources:
  - gitbook/platform/platform-services/master-data-service/change-control.md
related: []
tags:
  - master-data-service
  - change-control
  - approval-workflow
  - audit
  - permissions
  - platform-services
  - maker-checker
  - awe
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 7aa7e399f33f59edc5ccfc3854835242b70e46bd15958a72f7ba189b18807009
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/change-control
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/change-control.md`, part of the MDS platform services documentation.

## Summary

Published data in MDS is immutable; every change to a dataset or the geography follows a fixed lifecycle: draft → submit → approve → publish. A deployment chooses one of two approval modes — `permission` (maker-checker enforced within MDS) or `awe` (delegated to the Approval Workflow Engine). Both modes share the same draft and submission mechanics; the difference is who calls the approve/reject operation. A small set of administrative dataset attributes (description, publisher, theme, visibility, licence) bypass versioning and apply immediately. All changes — including administrative ones — are written to an append-only change log in the same transaction and forwarded to the Audit Manager and optionally WebSub; delivery is at-least-once with event-id-based de-duplication.

## Key claims

- Published versions are immutable; the database enforces this after publish.
- A dataset and the geography each have at most one open draft at a time; a draft starts as a copy of the highest published version.
- Submitting a draft freezes it and triggers a full integrity check: labels, hierarchy, schema, cross-dataset references, fixed entry codes, and (for geography) levels, units and change events. Drafts with no changes are refused.
- Approval mode is a deployment-time setting: `permission` is the MDS chart default; `awe` is the Commons Services default.
- In `permission` mode, maker ≠ checker is strictly enforced by stable user id, not display name; the submitter/editor cannot be the approver.
- In `awe` mode, MDS opens an AWE approval request on submit; AWE's policy drives stages and approvers and calls MDS back with the decision. MDS's own approve/reject endpoints are disabled in this mode.
- In `awe` mode, an approver needs both the MDS `referenceData:publish` (or `geo:publish`) permission and an open AWE task assigned to them; self-approval is forbidden by the default AWE policy.
- A submitted draft cannot be discarded in MDS when `awe` mode is active; the AWE request must be cancelled instead.
- Catalogue releases are approved by permission (not AWE) in both modes; the release publisher must not be its creator or the person who last set its members.
- Dataset description, publisher, theme, visibility and licence change without a draft or approval and take effect immediately; each such change is still logged and sent to the Audit Manager.
- MDS uses an outbox pattern: every change is written to its own append-only change log in the same transaction, then a relay retries delivery of unaccepted events at a configured interval.
- MDS emits two CloudEvents streams to the Audit Manager: one for every API call (`source: /openg2p/master-data-api`) and one for every catalogue change (`source: /openg2p/master-data`).
- Version-published, version-takes-effect, and release-published events are also sent to WebSub; all other events go only to the Audit Manager.
- Two Keycloak client roles are provisioned at install: `MASTER_DATA_ADMIN` (all permissions) and `MASTER_DATA_APPROVER` (publish permissions only; cannot edit).
- Eight fine-grained IAM permissions cover dataset and geography lifecycle separately: `referenceData:{create,edit,delete,publish}` and `geo:{create,edit,delete,publish}`.
- Reads require only a signed-in user (no specific permission).

## Terminology introduced

- **Draft** — the single open, editable working copy of a dataset version or geography; at most one per dataset/geography at a time; a copy of the highest published version.
- **Effective date** — the future date at which a published version becomes active; set at submit time; must not be earlier than the latest published version's effective date.
- **Change note** — a mandatory human-readable justification attached to a submission.
- **Approval mode** (`permission` / `awe`) — deployment-time switch that determines whether drafts are approved within MDS (maker-checker) or through the Approval Workflow Engine.
- **Maker-checker** — the `permission`-mode pattern where the submitter/editor and approver must be different users, compared by stable user id.
- **Change log** — an append-only internal table in MDS that records every catalogue change in the same transaction; serves as the outbox for the change feed and Audit Manager.
- **Change feed** — the external notification stream derived from the change log; consumed by downstream systems learning about new or effective versions.
- **At-least-once delivery** — the guarantee that events will reach consumers even after transient failures; receivers must de-duplicate on event id.
- **Details that change without a new version** — dataset-level administrative metadata (description, publisher, theme, visibility, licence) that bypass the draft/publish lifecycle and apply immediately.
- **Catalogue release** — a named, versioned bundle of dataset versions; approved by MDS permission in both approval modes.
- **MASTER_DATA_ADMIN** — Keycloak client role granting all MDS permissions.
- **MASTER_DATA_APPROVER** — Keycloak client role granting only publish permissions (approve/reject); cannot create or edit drafts.

## Cross-references

- Master Data Service (MDS) — the service this change-control flow governs
- Approval Workflow Engine (AWE) — external service that drives multi-stage approval in `awe` mode
- Audit Manager — receives CloudEvents for every API call and every catalogue change
- Keycloak — identity provider that holds the `master-data` client roles
- IAM (OpenG2P IAM) — the permission layer MDS delegates authorisation decisions to
- WebSub — receives a subset of change-feed events (publish and take-effect)
- Commons Services — the deployment bundle that installs MDS with `awe` mode on by default

## Notes for synthesis

- The source references an Admin Guide, an API Reference (datasets, geography, releases, AWE callback, approvals endpoints), a Concepts page (typed fields, catalogue release), a Geography page (change events), a Deployment page (settings, AWE setup), a Consumers page (change feed), and a Standards page (CloudEvents) — these are sibling documents in the same MDS section and should be linked when their source pages exist.
- The outbox/relay retry interval is configurable at deploy time but the source does not give a default value — worth flagging as a gap if an entity page needs to characterise the reliability model precisely.
- The source is internally consistent; no contradictions detected.
