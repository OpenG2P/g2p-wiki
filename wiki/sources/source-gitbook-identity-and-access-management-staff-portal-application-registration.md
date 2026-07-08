---
title: Staff Portal Application Registration
type: source
slug: >-
  source-gitbook-identity-and-access-management-staff-portal-application-registration
sources:
  - >-
    gitbook/identity-and-access-management/staff-portal-application-registration.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-deployment
tags:
  - iam
  - staff-portal
  - registration
  - keycloak
  - helm
  - cors
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 36d146aa6744576f00d48f13dc8953737559823c980a39007a8c38732dd0eb11
source_urls:
  - >-
    https://docs.openg2p.org/latest/identity-and-access-management/staff-portal-application-registration
---
## Origin

GitBook page at `gitbook/identity-and-access-management/staff-portal-application-registration.md`, describing how applications self-register their Staff Portal tile, roles, and permissions into the IAM Staff service at install time.

## Summary

The IAM Staff service manages the Staff Portal home screen — the tiles a staff user sees and the roles/permissions gating each. Previously, the catalog was seeded into IAM ahead of time, causing problems with hardcoded URLs and multiple instances of the same product. The solution is an idempotent self-registration API: at install time, each application POSTs its own tile metadata, permissions, and roles to `/user-access/staff_portal_applications`. The call is keyed by `application_mnemonic`, which must equal the application's Keycloak `client_id` — this equality is what lets IAM resolve tile visibility and role permissions from the user's JWT `resource_access` claims. For OpenG2P registries, registration is implemented as a Helm post-install/upgrade hook Job that obtains a token via client credentials and POSTs the payload. CORS origins must be added manually to IAM's config and the pods rerolled; uninstall does not auto-clean IAM rows.

## Key claims

- The IAM Staff service drives the Staff Portal home screen; applications self-register tiles, roles, and permissions via `POST /user-access/staff_portal_applications`.
- The `application_mnemonic` field must equal the application's Keycloak `client_id`; this equality is what lets IAM resolve which tiles a user can open and which permissions a role grants.
- The registration endpoint is an idempotent upsert keyed by `application_mnemonic`, so re-installs and upgrades safely refresh the entry without duplication.
- Role→permission mappings are rebuilt to exactly match the payload on each call; mappings dropped from the payload are removed. A role referencing a permission not in the `permissions` array is rejected with `400 Bad Request`.
- Self-registered rows are flagged so the IAM seed loader never overwrites them.
- For OpenG2P registries, registration is a Helm post-install/upgrade hook Job that waits for IAM reachability, obtains a token via client credentials, builds the payload, and POSTs with retry.
- Multiple instances of the same product coexist by each using a distinct mnemonic (e.g. `nsr-staff-portal`, `fr-staff-portal`), each backed by its own Keycloak client.
- CORS origins must be explicitly listed in `IAM_STAFF_CORS_ALLOW_ORIGINS`; wildcard (`*`) is forbidden because IAM uses auth cookies (credentialed requests). IAM must be restarted (Helm upgrade + pod roll) for new origins to take effect.
- `helm uninstall` of an application does not remove its IAM rows; cleanup is handled by application-specific uninstall tooling keyed on `application_mnemonic`.

## Terminology introduced

- **application_mnemonic** — the unique identifier an application uses to register with IAM; must equal the application's Keycloak `client_id`.
- **Staff Portal tile** — the clickable application card on the Staff Portal home screen, driven by IAM's registered application catalog.
- **self-registration** — the pattern by which an application pushes its own metadata into IAM at install time rather than relying on pre-seeded IAM configuration.
- **post-install Helm hook Job** — a Kubernetes Job triggered by Helm after install/upgrade, used by OpenG2P registries to execute the IAM registration call.
- **auth_api_register_staff_portal_application** — the IAM setting guarding the registration endpoint; configurable with `claim_name`/`claim_values` to restrict to a specific role.
- **IAM_STAFF_CORS_ALLOW_ORIGINS** — the IAM environment variable listing allowed CORS origins; read once at startup.

## Cross-references

- IAM Staff service (iam-staff-portal-api)
- Staff Portal (home screen / tile catalog)
- Keycloak (client_id, client roles, resource_access JWT claims, client credentials flow)
- OpenG2P registry Helm chart (post-install/upgrade hook Job)
- MinIO, Superset — named as built-in singletons in the IAM catalog
- National Social Registry (NSR) and Farmer Registry (FR) — cited as concrete multi-instance examples

## Notes for synthesis

- The CORS manual-step requirement is a notable operational friction point: new applications installed after IAM require a Helm upgrade and pod roll of IAM itself. This is worth surfacing in any entity page for IAM Staff or in deployment playbooks.
- The uninstall non-cleanup behaviour (stale tiles remain, rendered disabled) is a known gap; cleanup is delegated to application-specific tooling (`uninstall-registry.sh`), not to Helm or IAM itself.
- The mnemonic == Keycloak client_id rule is a hard constraint that entity pages for IAM Staff and for individual registries should both reference.
