---
title: 'G2P Bridge — Deployment: Dashboards (Superset)'
type: source
slug: source-gitbook-g2p-bridge-deployment-dashboards
sources:
  - gitbook/g2p-bridge/deployment/dashboards.md
related: []
tags:
  - g2p-bridge
  - superset
  - dashboards
  - monitoring
  - deployment
  - observability
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: fced162c3c9ce3f176f9e36b33e64a8a8e221ce83c4663034c81269d40d64ee9
source_urls:
  - 'https://docs.openg2p.org/products/g2p-bridge/deployment/dashboards'
---
## Origin

GitBook documentation page at `gitbook/g2p-bridge/deployment/dashboards.md`, part of the G2P Bridge deployment section.

## Summary

The G2P Bridge ships five read-only Apache Superset monitoring dashboards covering disbursements, failures, reconciliation, SPAR mappings, and the Example Bank simulator. The dashboards are decoupled from the Helm chart and must be uploaded manually by a Superset admin — a deliberate design choice driven by the independent lifecycles of Superset and the bridge. The bridge chart automates creation of a `superset_ro` SELECT-only Postgres role and stores its password in a Kubernetes Secret; on import, admins paste this password once and Superset then reuses the connection by UUID on all subsequent re-imports. A [`provision_dashboards.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/deployment/superset/provision_dashboards.py) script provides an alternative programmatic provisioning path suited to external or renamed database setups.

## Key claims

- Five dashboards are offered: Operations Overview, Failures & Exceptions, Reconciliation & Settlement, SPAR Mappings/Strategies/Parties, and Example Bank (Simulator), sourcing from `g2p_bridge`, `spar`, and `example_bank_db` databases respectively.
- All dashboards are read-only and release-agnostic; table names are stable across bridge releases.
- The bridge Helm chart creates the `superset_ro` role (SELECT-only across all three databases) when `supersetReadOnly.enabled: true` is set; the role's password is stored in a Secret named `<release>-superset-ro` and kept stable across upgrades via `resource-policy: keep`.
- Dashboard upload is a three-step manual process: download `g2p-bridge-dashboards.zip`, get the read-only password from the Secret, import via Superset Settings → Import Dashboards with "Overwrite existing" ticked.
- The password is entered only on the first import; Superset matches connections by UUID and silently reuses them thereafter.
- The bundled ZIP hardcodes host `commons-postgresql` and databases `g2p_bridge`/`spar`/`example_bank_db`; for non-default setups, admins must either edit connections post-import or use [`provision_dashboards.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/deployment/superset/provision_dashboards.py) with environment-specific overrides.
- The bridge database name is derived from the Helm release name (dashes converted to underscores): e.g., release `openg2p-bridge` → database `openg2p_bridge`.
- Re-importing with "Overwrite existing" updates dashboards in-place (same UUID, same URLs); charts removed from a newer bundle are not auto-deleted.
- The `permission denied for table` error occurs when grants were applied before the bridge created its tables; fix by re-running `helm upgrade` (which re-runs the grant job) or granting directly as a superuser.
- After a reinstall, dashboard connection errors only occur if `--drop-superset-ro` was used, the Secret was deleted, or the environment was replaced — a plain `helm uninstall` preserves the Secret and password.
- Clean teardown requires two steps in order: run `remove_dashboards.py` inside the Superset pod, then `uninstall-bridge.sh --drop-superset-ro`.
- The dashboards are defined as code in [`deployment/superset/provision_dashboards.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/deployment/superset/provision_dashboards.py) (idempotent); the shareable ZIP is regenerated from this script.

## Terminology introduced

- **`superset_ro`** — the SELECT-only Postgres role created by the bridge chart for Superset's data-source connections; never has write access.
- **`<release>-superset-ro` Secret** — Kubernetes Secret holding the generated `superset_ro` password; persists across upgrades and plain uninstalls via `resource-policy: keep`.
- **[`provision_dashboards.py`](https://github.com/OpenG2P/g2p-bridge/blob/develop/deployment/superset/provision_dashboards.py)** — idempotent Python script for programmatic dashboard provisioning, suitable for external or renamed database environments; also used to regenerate the ZIP bundle.
- **`remove_dashboards.py`** — script run inside the Superset pod that deletes both the dashboards and their database connections, enabling a clean re-import with password prompt.
- **`g2p-bridge-dashboards.zip`** — the exportable dashboard bundle distributed via GitHub Release assets or the `deployment/superset/` directory.
- **UUID-based connection matching** — Superset's mechanism for identifying existing database connections during import; prevents duplicate connections but also means re-import never re-prompts for a password on an existing connection.

## Cross-references

- G2P Bridge (the core disbursement platform whose databases the dashboards monitor)
- Apache Superset (`commons-services-superset`, the dashboard hosting platform)
- SPAR (Social Payments Account Registry, one of the monitored databases)
- Example Bank / simulator (`example_bank_db`, the third monitored database)
- G2P Bridge Helm chart (provisions the `superset_ro` role and Secret)
- `commons-postgresql` (the in-cluster Postgres host assumed in the bundled ZIP)

## Notes for synthesis

- The manual upload requirement is explicitly justified: Superset and bridge have independent lifecycles; preloaded dashboards would reference tables that might not exist. This is a notable design rationale worth capturing in the entity page for G2P Bridge deployment.
- There is a subtle ordering hazard: the `superset_ro` role grants must be applied after the bridge has created its tables, particularly on external Postgres where the database owner differs from the app user. The chart's grant job now waits for tables to exist and sets default privileges for all table-owning roles — this is a non-obvious operational detail.
- The `--drop-superset-ro` flag is a footgun: using it during a planned reinstall creates a password mismatch that is not self-healing. The source is explicit that it should only be used for permanent removals.
- Connection host and database name in the ZIP are hardcoded to the in-cluster defaults; this means the ZIP is not portable as-is to external Postgres setups without post-import edits or use of the provisioner script.
- No version numbers or chart version constraints are mentioned; confidence remains high for the operational procedures described.

## Links in the source

- [deployment/superset/01-readonly-role.sql](https://github.com/OpenG2P/g2p-bridge/blob/develop/deployment/superset/01-readonly-role.sql)
