---
title: 'G2P Bridge Deployment: Teardown / Uninstall'
type: source
slug: source-gitbook-g2p-bridge-deployment-teardown
sources:
  - gitbook/g2p-bridge/deployment/teardown.md
related: []
tags:
  - g2p-bridge
  - deployment
  - teardown
  - helm
  - kubernetes
  - postgresql
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: da32760de9f026c2bf9409984301811a4dc80a6324cd941d988a2b6667917870
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/deployment/teardown
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/teardown.md`, documenting the complete uninstall procedure for a G2P Bridge Helm release.

## Summary

`helm uninstall` alone is insufficient to fully remove a G2P Bridge deployment because the PostgreSQL databases and roles live in a shared `commons-postgresql` instance outside Helm ownership, and hook Jobs plus retained PVs linger after release removal. The repository ships [`deployment/scripts/uninstall-bridge.sh`](https://github.com/OpenG2P/g2p-bridge/blob/develop/deployment/scripts/uninstall-bridge.sh) to handle the full teardown sequence: it runs `helm uninstall`, removes leftover hook Jobs/Pods, sweeps labelled Secrets/ConfigMaps, drops the Bridge-owned Postgres databases and roles via `kubectl exec`, and deletes PVCs and Retain-policy PVs. The script drops only the Bridge's own databases (`g2p_bridge`, `example_bank_db`) and never touches `registry_db`, `pbms_db`, the `commons-postgresql` pod itself, or the Keycloak realm/client. Flags allow dry-run preview, non-interactive CI use, selective preservation of the Example Bank database, and optional cleanup of the `superset_ro` analytics role. Superset dashboards require a separate manual step (`remove_dashboards.py`) as they live in Superset's own metadata DB.

## Key claims

- `helm uninstall` does not drop the PostgreSQL database or role for a Bridge release; they survive in the shared `commons-postgresql` instance.
- Hook Jobs (`postgres-init`, `keycloak-init`) and retained PVs persist after `helm uninstall` and require explicit cleanup.
- The uninstall script is located at [`deployment/scripts/uninstall-bridge.sh`](https://github.com/OpenG2P/g2p-bridge/blob/develop/deployment/scripts/uninstall-bridge.sh) in the `g2p-bridge` repository.
- The script executes teardown in order: helm uninstall → delete hook Jobs/Pods → sweep labelled Secrets/ConfigMaps → drop Postgres databases/roles → delete PVCs → delete PVs.
- Databases dropped are `<release-with-underscores>` (e.g. `g2p_bridge`) and `example_bank_db`; `registry_db` and `pbms_db` are never touched.
- `example_bank_db` and `bankuser` are fixed names (not release-scoped), so dropping them affects all Bridge releases sharing one Postgres; `--keep-example-bank-db` prevents this.
- The Keycloak realm/client (`g2p-bridge`) is intentionally left intact since `keycloak-init` is idempotent and a reinstall reuses it.
- `--dry-run` prints the full blast radius without making changes; `--yes` / `-y` skips interactive confirmation for CI use.
- `--drop-superset-ro` is required to also remove the `superset_ro` analytics role and its Secret; without it they are preserved for reinstall.
- Superset dashboards are not removed by the script and require running `remove_dashboards.py` inside the Superset pod.
- Script prerequisites: `kubectl` with cluster-admin rights, `helm`, and `bash` 4+.

## Terminology introduced

- **`commons-postgresql`** — the shared PostgreSQL Helm release that hosts databases for multiple OpenG2P components; not owned by the Bridge Helm release.
- **`postgres-init` / `keycloak-init`** — Helm hook Jobs that set up the database and Keycloak client on install; use `hook-delete-policy: before-hook-creation`, so they persist after the release is removed.
- **`superset_ro`** — an analytics read-only Postgres role created for Superset integration; optionally cleaned up via `--drop-superset-ro`.
- **`example_bank_db` / `bankuser`** — fixed-name database and role for the bundled Example Bank component; shared across all Bridge releases on a given Postgres instance.

## Cross-references

- G2P Bridge deployment (Helm charts / deployment scripts)
- Example Bank (bundled component with shared DB names)
- Keycloak (realm/client left intact post-teardown)
- Superset dashboards (`dashboards.md#uninstalling-clean-teardown` for complementary cleanup)
- `commons-postgresql` (shared PostgreSQL instance used across OpenG2P components)

## Notes for synthesis

- The teardown doc implies that `example_bank_db` being a fixed (non-release-scoped) name is a known design limitation with operational consequences in multi-release environments — worth surfacing in entity or deployment pages.
- The intentional preservation of the Keycloak realm is a deliberate idempotency design decision, not an oversight.
- The separation between Helm-managed resources and out-of-band resources (shared Postgres, Keycloak) is a recurring architectural pattern in OpenG2P deployments that synthesis should carry into entity/concept pages.
