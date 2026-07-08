---
title: 'G2P Bridge Deployment: Dashboards (Superset)'
type: source
slug: source-gitbook-g2p-bridge-deployment-dashboards
sources:
  - gitbook/g2p-bridge/deployment/dashboards.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - g2p-bridge
  - superset
  - dashboards
  - monitoring
  - deployment
  - operations
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: bff048dcb7bab771d84546c361ab92807f41533a546d948dfef9729df20069d6
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/deployment/dashboards'
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/dashboards.md`, part of the G2P Bridge deployment guide.

## Summary

The G2P Bridge ships five read-only Apache Superset monitoring dashboards covering disbursements, failures, reconciliation, SPAR mappings, and the Example Bank simulator. The Helm chart is intentionally decoupled from Superset — dashboards are uploaded manually by a Superset admin, not auto-provisioned, because Superset and the bridge have independent lifecycles. A SELECT-only Postgres role (`superset_ro`) is automated by the bridge chart and its password is stored in a Kubernetes Secret kept stable across upgrades. Dashboard bundles are release-agnostic (table names are stable across releases) but database connections are environment-specific, requiring either post-import editing or the `provision_dashboards.py` provisioner script for non-default setups.

## Key claims

- Five dashboards are provided: Operations Overview, Failures & Exceptions, Reconciliation & Settlement, SPAR Mappings/Strategies/Parties, and Example Bank (Simulator).
- All dashboards are read-only; they connect to `g2p_bridge`, `spar`, and `example_bank_db` databases.
- The `superset_ro` Postgres role is created by the bridge Helm chart when `supersetReadOnly.enabled: true` is set; it is run on every install and upgrade.
- The `superset_ro` password is stored in a Kubernetes Secret named `<release>-superset-ro` and is kept stable across uninstall/reinstall (via `resource-policy: keep`).
- Dashboards are uploaded manually via **Settings → Import Dashboards** in Superset; the password is entered once at first import and reused by UUID on subsequent imports.
- Re-importing with "Overwrite existing" updates dashboards in place by UUID — same URLs, no duplicates, but charts removed from a newer bundle are not auto-deleted.
- The bundled ZIP hardcodes host `commons-postgresql` and databases `g2p_bridge`, `spar`, `example_bank_db`; external or renamed setups must edit connections or use `provision_dashboards.py`.
- The bridge DB name is derived from the Helm release name (dashes → underscores): release `g2p-bridge` → database `g2p_bridge`, release `openg2p-bridge` → `openg2p_bridge`.
- The `superset_ro` role grant job waits for tables to exist before granting, and sets default privileges for all table-owning roles, fixing timing issues on fresh or external-Postgres installs.
- A "connection error after reinstall" occurs only when `--drop-superset-ro` was used or the Secret was deleted — fixed by re-running the provisioner or editing the connection in Superset.
- Clean teardown requires two ordered steps: remove dashboards via `remove_dashboards.py`, then run `uninstall-bridge.sh --drop-superset-ro`.
- `provision_dashboards.py` is the canonical idempotent source of truth for dashboard definitions; the distributable ZIP is regenerated from it.

## Terminology introduced

- **`superset_ro`** — SELECT-only Postgres role used by Superset to connect to bridge/SPAR/Example Bank databases.
- **`<release>-superset-ro` Secret** — Kubernetes Secret holding the generated `superset_ro` password, preserved across helm uninstall by `resource-policy: keep`.
- **`provision_dashboards.py`** — idempotent Python script that creates Superset database connections and dashboards programmatically; also used to reconcile stale passwords without re-importing the ZIP.
- **`remove_dashboards.py`** — script that deletes both the dashboards and their database connections from Superset (required before a clean-teardown uninstall).
- **`g2p-bridge-dashboards.zip`** — the exportable dashboard bundle distributed via GitHub Release assets or `deployment/superset/`; passwords are masked in the export.
- **`--drop-superset-ro`** — flag to `uninstall-bridge.sh` that drops the `superset_ro` role and its Secret; omit for non-permanent uninstalls.

## Cross-references

- G2P Bridge Helm chart (`supersetReadOnly.enabled` value, `global.bridgeDB`, `global.exampleBankDB`, `global.sparDB`)
- Apache Superset (`commons-services-superset`) — the monitoring platform
- SPAR (Social Payments Account Registry) — one of the source databases
- Example Bank simulator (`example_bank_db`) — bridge testing/simulation component
- `deployment/superset/01-readonly-role.sql` — manual alternative for creating the `superset_ro` role without Helm automation

## Notes for synthesis

- The decoupling rationale (independent lifecycles) is explicitly stated and is load-bearing for the entity page on G2P Bridge — it explains why a seemingly missing automation is intentional design.
- The UUID-based connection matching behaviour in Superset is a subtle operational detail that explains why re-import does not re-prompt for passwords; this is the root cause of the "stale password after reinstall" failure mode.
- The bridge DB naming convention (release name dashes → underscores) is easy to miss and causes real connection failures; worth surfacing in any G2P Bridge entity or deployment entity page.
- The timing issue with grants on external Postgres (grants applied before tables exist) and its fix (job waits + default privileges for all owning roles) indicates a known past deployment pain point.
