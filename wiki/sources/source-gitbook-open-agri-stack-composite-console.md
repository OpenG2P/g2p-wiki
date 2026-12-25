---
title: 'Gitbook: Open Agri Stack Composite Console'
type: source
slug: source-gitbook-open-agri-stack-composite-console
sources:
  - gitbook/open-agri-stack/composite/console.md
related: []
tags:
  - open-agri-stack
  - composite
  - console
  - staff-portal
  - iam
  - audit
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e09078bbcf25a0761393328301b575d7185b2dc74832f410010ff46342326b3a
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/composite/console
---
## Origin

GitBook page at `gitbook/open-agri-stack/composite/console.md`, part of the Open Agri Stack Composite documentation.

## Summary

The Composite Console is a read-only staff web interface that surfaces operational status and configuration of the Agri Composite service. It is organised into five pages — Overview, Use cases, Registries, Partners, and Activity — each pulling live data from the Composite service's admin API or from Partner Management. Configuration changes (use cases, registries, settings) remain in Helm values; partner and consent management remain in their respective portals. The console registers itself with Keycloak as the `agri-composite` application and gates all admin API calls on the `composite:view` permission. It maintains its own call log in a Postgres table (`agri_composite`), writing one row per verified-signature query, retaining rows for 90 days by default, and showing up to 10,000 matching rows in the Activity page.

## Key claims

- The console is **read-only**; use-case and registry configuration is changed via Helm/Git, not the console UI.
- Overview page shows: Composite partner ID, consent mode, Exchange Consent Manager reference, signing key, Audit Manager on/off status, counts of use cases (including load failures), registries, partners, and calls/failures in the last 24 hours.
- Use cases page shows each published use case's sources, dependency ordering (`depends_on`), required/optional data scopes, input fields, output mapping, and which partners have a policy granting it.
- Registries page shows each registry's URL, reachability (data scope catalogue load, not search), and the full data scope catalogue cached for 5 minutes; this is the intended place for admins to pick scopes when authoring use cases.
- Partners page reads from Partner Management and lists every partner with a policy for a published use case; if PM is unreachable it shows a warning and the count displays a dash.
- Activity page is the call log, filtered by partner, use case, and outcome; newest first; never stores subject identity, consent content, or query data — only time, HTTP status, outcome/reason, duration, per-source status, and consent ID.
- Call log rows are written in background batches so queries never block on the database.
- Rows older than `console.activityRetentionDays` (default 90) are pruned daily by a single elected worker across all pods.
- The console API is `GET /composite/v1/admin/...`, accessible only with an IAM session holding `composite:view`.
- The partner API is unaffected by console login checks.
- Two IAM roles: `AGRI_COMPOSITE_ADMIN` (permissions `composite:view`, `composite:manage`) and `AGRI_COMPOSITE_VIEWER` (`composite:view`).
- Console is on by default; settings are in the composite Helm chart under the `console` key.
- Editing use cases via the console is planned but not yet implemented (see roadmap).

## Terminology introduced

- **Composite Console** — the read-only staff UI for operational visibility into the Agri Composite service.
- **data scopes** — registry-defined groupings of fields that use-case sources request; a scope is either required (consent must grant it) or optional (fields become `null` if not granted).
- **`composite:view` / `composite:manage`** — IAM permission strings governing console access.
- **`AGRI_COMPOSITE_ADMIN` / `AGRI_COMPOSITE_VIEWER`** — Keycloak roles for the `agri-composite` application.
- **`console.activityRetentionDays`** — Helm/config parameter controlling how many days the call log is retained (default 90).
- **`agri_composite`** — the Postgres database (schema/database name) used by the console for its call log.
- **Exchange Consent Manager** — the external consent service referenced in the Composite's Overview page.

## Cross-references

- Composite service (Agri Composite) — the backend the console administers
- Partner Management portal — manages partners, their keys, and use-case grants; the console reads from it
- Consent Manager — manages consents; the console links to it
- IAM staff portal (Keycloak staff realm) — authentication layer for console login
- Audit Manager — external audit log; has no read API so the console maintains its own call log
- Composite Helm chart — configuration home for console settings (`console.*` values)
- Open Agri Stack use-case configuration — describes data scopes referenced by the Use cases page
- Open Agri Stack roadmap — planned feature: editing use cases in the console

## Notes for synthesis

- The distinction between the Audit Manager (write-only, no read API) and the console's own call log is architecturally significant: the console duplicates a subset of audit data into Postgres specifically to enable the Activity UI. An entity page for the Composite should capture this split.
- The 10,000-row display cap and "10000+" label is an operational detail worth flagging for operators.
- `composite:manage` is noted as "kept for editing later," confirming the read-only state is intentional and temporary — synthesis should note this as a known planned change, not an oversight.
- The registry reachability check (data scope catalogue load, not the actual search endpoint) is a subtle distinction that could mislead operators who assume a "reachable" registry means queries will succeed.
