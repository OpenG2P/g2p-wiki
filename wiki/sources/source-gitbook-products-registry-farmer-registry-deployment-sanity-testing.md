---
title: 'Farmer Registry: Sanity Testing'
type: source
slug: source-gitbook-products-registry-farmer-registry-deployment-sanity-testing
sources:
  - gitbook/products/registry/farmer-registry/deployment/sanity-testing.md
related: []
tags:
  - farmer-registry
  - testing
  - sanity
  - dci
  - change-request
  - awe
  - helm
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 3e38b60a83e3aa9cbe9fb5c8d4853e14f8345a5f65c93b6ac6cb49cdc32d71c6
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/farmer-registry/deployment/sanity-testing
---
## Origin

GitBook page at `products/registry/farmer-registry/deployment/sanity-testing.md`, describing the in-cluster pytest sanity suite shipped with the Farmer Registry Helm chart.

## Summary

The Farmer Registry ships a pytest sanity suite (`openg2p/openg2p-farmer-registry-sanity`) executed as a post-install/upgrade Helm Job. The suite has two tiers: `smoke` (2 tests, runs by default, creates no fixtures) and `e2e` (9 tests, opt-in via `sanity.runE2e=true`, requires full seeding). The e2e exercises two end-to-end flows: DCI data-sharing (partner signs a DCI envelope + consent JWS; the registry enforces signature validation and consent-scoped field clamping) and the change-request lifecycle (create → AWE approval → record apply → version history → Audit Manager). Test fixtures are injected by ordered Helm hook Jobs (weights 10–13) that seed the AWE approval policy, a partner key in Partner Management, a CM binding, a Keycloak user, and a test farmer via direct SQL. By default `failOnError=false`, so the Job exits 0 even on failure to avoid blocking a deploy. The suite is also runnable from a laptop via `test/sanity/run-local.sh` using port-forwards and the same Secrets the Helm Job consumes.

## Key claims

- There are 11 tests total: 2 smoke (`test_partner_ping`, `test_openapi_has_dci_search`) and 9 e2e.
- The e2e is disabled by default (`sanity.runE2e=false`); a normal install runs smoke only and creates no fixtures.
- DCI rejection responses are HTTP 200 with `header.status = "rjct"` in the body, not 4xx codes.
- Consent enforcement controls field clamping (which columns return), not row filtering; the registry does not filter result rows by the consent subject.
- The sanity user is granted the AWE_ADMIN role so it can approve every task on a change request regardless of assignee, because the shipped demo approvers (`alex.carter`/`nina.patel`) have temporary Keycloak passwords that fail password-grant login.
- The change-request approval path goes through `/awe/submit_task_decision` (the AWE proxy), not `/change-requests/approve_change_request`; the latter bypasses the AWE workflow.
- AWE does not apply the change itself — it posts an HMAC-signed webhook back to the registry, which applies the change asynchronously; the test polls for up to `sanity.aweSettleTimeout` (default 90 s).
- Audit Manager has no query API; the audit assertion reads the `audit_events` Postgres table directly with polling.
- The test farmer is SQL-injected (not registered via the staff portal) because it must already be in an ACTIVE state for DCI tests; `search_text` is written explicitly since ORM listeners do not fire on raw SQL.
- The sanity Helm Job runs at hook-weight 25, after `iam-register` (weight 20); the `iam-register` Job must complete first or change-request tests fail with `403 "Insufficient resource_access roles"`.
- Keycloak must be reached over its public URL, not a port-forward, because the token `iss` claim must match the APIs' configured issuer.
- AWE must be configured with the external Keycloak issuer for user tokens; using the internal issuer causes `AWE-ERR-006: Invalid issuer` on approval.
- Running the e2e with both `partnerSignatureValidationEnabled=false` and `consentEnforcementEnabled=false` produces 1 pass and 4 skips — meaningful enforcement is not verified.
- The suite deliberately does not clean up fixtures; teardown is manual via provided SQL and Keycloak Admin API calls.
- Re-running the e2e requires clearing the prior change request; the registry's sequence check blocks a new one for the same record while a pending request exists.
- The Partner Management key (`PARTNER_CM_SANITY`) and Consent Manager binding (`FR_SANITY_PARTNER`) are persistent shared fixtures intentionally not deleted between runs.
- DCI template rendering requires MinIO-hosted Jinja templates seeded by `db-seed` when `dbSeed.loadTemplates=true` (default); without them DCI search returns empty results.

## Terminology introduced

- **Sanity suite** — the pytest test suite packaged as `openg2p/openg2p-farmer-registry-sanity` and run as a Helm hook Job.
- **Smoke tier** — pytest marker `smoke`; runs by default, creates no fixtures, only checks liveness.
- **E2e tier** — pytest marker `e2e`; opt-in (`runE2e=true`), requires seeded fixtures, exercises full DCI and change-request flows.
- **`sanity.failOnError`** — Helm value controlling whether a test failure causes a non-zero Job exit (defaults to `false`).
- **AWE_ADMIN** — AWE role that allows a user to decide any task regardless of the assigned approver.
- **`sanity-e2e`** — the Keycloak test user provisioned by the sanity seed Jobs.
- **`SANITY-FARMER-0001`** — the `functional_record_id` marker for the injected test farmer.
- **HMAC-signed webhook** — the mechanism AWE uses to notify the registry that a workflow decision is final; the registry applies the change only on receipt of this.
- **`db-seed` Job** — Helm hook (weight 10) that seeds the AWE approval policy SQL and DCI Jinja templates.
- **`run-local.sh`** — script for running the sanity suite locally via port-forwards against a live cluster.

## Cross-references

- Farmer Registry (the module under test)
- Partner Management (holds the sanity partner key; queried during DCI envelope signature verification)
- Consent Manager (holds the CM binding and policy; validates the consent JWS and returns effective data scopes)
- Approval Workflow Engine / AWE (executes the change-request approval workflow; posts the HMAC webhook back)
- Audit Manager (receives audit events from the staff-portal-api; assertions read its `audit_events` table directly)
- Keycloak / IAM service (staff authentication; the sanity Keycloak user; `iam-register` hook must precede the sanity Job)
- MinIO (hosts Jinja templates used for DCI record rendering)
- Helm chart for Farmer Registry (`values.yaml` keys under `sanity`)

## Notes for synthesis

- The `failOnError=false` default is a deliberate operability choice: sanity failures are observable (pod logs) but never block a production deploy. Entity synthesis should capture this as a design rationale point for the Farmer Registry entity page.
- The ordering dependency between `iam-register` (weight 20) and the sanity Job (weight 25) is a non-obvious cross-entity constraint; it should be surfaced in any entity page covering the Farmer Registry's Helm lifecycle.
- The assertion that DCI rejections are HTTP 200 with a body-level status (`rjct`) is a protocol detail of the DCI sync-search protocol, not a Farmer Registry quirk; worth noting in any concept or entity page about DCI interoperability.
- The AWE external-vs-internal issuer misconfiguration (`AWE-ERR-006`) is a commonly hit failure mode that should be captured as a pitfall in a Farmer Registry deployment entity or playbook.
- The source is self-consistent with no detected contradictions. The DCI gate-off behaviour section (1 pass, 4 skips) is a useful calibration note for any playbook covering Farmer Registry deployment verification.
