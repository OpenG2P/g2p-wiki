---
title: 'OpenAgriStack Deployment: Upgrades and Uninstall'
type: source
slug: source-gitbook-open-agri-stack-deployment-upgrades-and-uninstall
sources:
  - gitbook/open-agri-stack/deployment/upgrades-and-uninstall.md
related: []
tags:
  - open-agri-stack
  - deployment
  - upgrades
  - uninstall
  - helm
  - rancher
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 35214c5b5dcadae84b72c96d0bd6a259139fee6a5fe998d0b1dfa2e3adc4bc8a
source_urls:
  - >-
    https://docs.openg2p.org/products/open-agri-stack/deployment/upgrades-and-uninstall
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/upgrades-and-uninstall.md` from the OpenG2P documentation repository, covering upgrade and uninstall procedures for the OpenAgriStack deployment.

## Summary

This page documents how to upgrade and uninstall individual OpenAgriStack components deployed via Rancher and Helm. Each install (Commons Base, Commons Services, Farmer Registry, Crop Sown Registry, Livestock Registry, Composite) is upgraded independently through the Rancher UI using a 1200-second timeout. The page details what each component's upgrade Jobs do on re-run, Composite-specific upgrade considerations (image pinning, use-case hot-reload, signing key retention), a detailed six-step migration guide for a breaking hostname rename across four services, and per-component uninstall scripts that clean up databases and IAM rows beyond what `helm uninstall` removes.

## Key claims

- Upgrades are performed per-install in Rancher (**Apps → Installed Apps → ⋮ → Edit/Upgrade**) with Helm Timeout set to `1200` seconds and Wait enabled; success is indicated by **Deployed** status and all Jobs showing **1/1**.
- There is no OpenAgriStack-wide upgrade script or coordinated version; the Exchange and each department may upgrade on their own schedules.
- On upgrade, all install-time hook Jobs (db-seed, sanity checks, IAM registration) run again; seed Jobs are designed to be idempotent.
- Composite's `composite.useCases` configuration change is hot-loaded by running pods within the reload interval — no chart upgrade or pod restart is needed.
- Composite's signing key Secret is preserved across upgrades; rotating it is a separate procedure documented in the Keys page.
- Registries built against Registry Platform `1.3.0` release candidates sign attachment URLs against the in-cluster object store host (`commons-garage:3900`), which a browser cannot reach; the fix is to set the Object Store host/port/HTTPS values on the upgrade form or on the existing install without upgrading.
- A breaking hostname rename affects four hosts: `agri-composite` → `agri-composite-partner-api` (partner API), `agri-composite-console` → `agri-composite` (staff console), `consent-partner-portal` → `partner-consent-portal`, `iam-staff-ui` → `iam`.
- The hostname rename migration requires six ordered steps: partner notification, upgrade of Exchange and department Commons Services, database UPDATE of JWKS URL in Partner Management, Keycloak redirect URI corrections, Staff Portal tile URL update, and functional test.
- After the hostname rename, the old API host stops answering immediately; no host serves both old and new hostnames simultaneously.
- `helm uninstall` alone leaves databases, IAM rows, and some Secrets behind; each product ships a dedicated uninstall script with `--dry-run` and `--keep-db` / `--keep-iam` flags.
- The Composite uninstall script does not remove its Keycloak client and does not touch PVCs.
- Reinstalling Commons Services loses all registry Superset dashboards; each registry reimports its dashboards only when installed or upgraded, so a reinstall must be followed by upgrading each registry.
- Uninstall scripts do not touch Partner Management or the Consent Manager; partner records, keys, and policies must be manually disabled or revoked if needed.

## Terminology introduced

- **Commons Base** — the base Helm chart layer of OpenAgriStack commons infrastructure.
- **Commons Services** — the services-layer Helm chart; contains Exchange-role configuration under `global.agriStackExchange`.
- **Composite** — the OpenAgriStack Composite component, which aggregates registry data for partner access; has a console UI and a partner API, now at distinct hostnames after the rename.
- **Exchange** — the national-level OpenAgriStack deployment namespace/grouping (distinct from per-department namespaces).
- **Composite JWKS URL** — the URL departments use to fetch the Composite's signing keys; must be manually updated in the partner management database during the hostname migration.
- **`--drop-signing-secret`** — flag on the Composite uninstall script that controls whether the signing key Secret is deleted (not removed by default).
- **`commons-garage:3900`** — in-cluster object store host used by older registry versions, unreachable from a browser.
- **`global.agriStackExchange`** — Helm values path where Exchange role questions are grouped after a configuration restructure in Commons Services.

## Cross-references

- OpenAgriStack README (hostname rules, successful install definition)
- Commons Helm chart (teardown procedure, component upgrade behavior)
- Consent Management deployment (sanity tests on upgrade)
- Farmer Registry deployment (data seeding, install sequence)
- Crop Sown Registry deployment
- Livestock Registry deployment (Superset dashboards Job)
- Composite administration: Releasing Registry Data to the Composite (scope policy decisions after use-case changes)
- OpenAgriStack Keys administration page (key rotation, older-install key procedures)
- OpenAgriStack testing page (post-upgrade functional test)
- OpenAgriStack production page (nginx in front of the Composite)
- Partner Management functional specifications (access policies)
- Object store / country data and seeding (fix for older attachment URLs without upgrading)

## Notes for synthesis

- The hostname migration steps include raw SQL (`UPDATE pm_partners SET jwks_url = ...`) targeting the `partner_management` database, specific to the `PARTNER_AGRI_COMPOSITE` partner_id — this is operationally significant detail not duplicated elsewhere.
- The warning that the Composite rename causes an immediate API outage (no transition period with both hostnames live) is a sharp operational risk worth highlighting in any deployment entity or playbook page.
- The document cross-references several pages not yet present as wiki sources (Keys, testing, production/nginx); those pages may carry additional upgrade-related content.
- The note about `global.agriStackExchange` being a breaking change in Commons Services upgrade (requires re-entering Exchange Role or it defaults to `none`) is easy to overlook and should surface in a playbook or entity page.

## Links in the source

- [scripts/uninstall-agri-composite.sh](https://github.com/openg2p/open-agri-stack/blob/develop/scripts/uninstall-agri-composite.sh)
- [scripts/uninstall-registry.sh](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/uninstall-registry.sh)
- [scripts/uninstall-registry.sh](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/uninstall-registry.sh)
- [scripts/uninstall-registry.sh](https://github.com/OpenG2P/farmer-registry/blob/develop/scripts/uninstall-registry.sh)
