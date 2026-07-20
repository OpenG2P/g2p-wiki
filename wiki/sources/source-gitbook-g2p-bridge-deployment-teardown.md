---
title: 'G2P Bridge Deployment: Teardown / Uninstall'
type: source
slug: source-gitbook-g2p-bridge-deployment-teardown
sources:
  - gitbook/g2p-bridge/deployment/teardown.md
related:
  - entity-g2p-bridge
  - source-gitbook-g2p-bridge-deployment-readme
  - source-gitbook-g2p-bridge-deployment-helm-charts
tags:
  - g2p-bridge
  - deployment
  - teardown
  - helm
  - kubernetes
  - postgresql
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 7a3772163d0df5b8c588d34f903c74c50b0c7dd237bfb5c31de09b5b62765730
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/deployment/teardown'
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/teardown.md`, documenting the complete uninstall procedure for a G2P Bridge Helm release.

## Summary

`helm uninstall` alone is insufficient to fully remove a G2P Bridge deployment because PostgreSQL databases and roles live inside the shared `commons-postgresql` instance outside Helm's ownership. The repository ships `deployment/scripts/uninstall-bridge.sh` to handle the full teardown. The script proceeds in six ordered steps: Helm uninstall, deletion of leftover hook Jobs (`postgres-init`, `keycloak-init`), sweep of labelled Secrets/ConfigMaps, dropping of Bridge-owned Postgres databases and roles via `kubectl exec`, deletion of PVCs, and deletion of retained PVs. The script deliberately preserves the `commons-postgresql` pod, any unrelated databases (`registry_db`, `pbms_db`), and the Keycloak realm/client. Superset dashboards are not removed and require a separate `remove_dashboards.py` step.

## Key claims

- `helm uninstall` does **not** drop the PostgreSQL database and role; they survive in the shared `commons-postgresql` instance.
- The uninstall script drops only databases created by this chart's `postgres-init`: a release-scoped DB (e.g. `g2p_bridge`) and `example_bank_db` (the bundled Example Bank).
- `registry_db` and `pbms_db` are explicitly out of scope — they belong to other components and are never touched.
- The script never deletes the `commons-postgresql` pod/instance; it only `kubectl exec`s into it.
- The Keycloak realm/client (`g2p-bridge`) is left intact; `keycloak-init` is idempotent and a re-install will reuse it.
- `example_bank_db` and `bankuser` are fixed, non-release-scoped names — dropping them affects all Bridge releases sharing one Postgres; `--keep-example-bank-db` guards against this.
- A `--dry-run` flag prints the full blast radius without making changes; `--yes` skips interactive confirmation for CI use.
- The `--drop-superset-ro` flag is required to also remove the `superset_ro` analytics role; by default it is preserved for reinstall.
- Superset dashboards require a separate `remove_dashboards.py` script run inside the Superset pod.
- Prerequisites: `kubectl` with cluster-admin rights, `helm`, and `bash` 4+.

## Terminology introduced

- **`commons-postgresql`** — the shared PostgreSQL Helm release that hosts databases for multiple OpenG2P components including G2P Bridge, Registry, and PBMS.
- **`example_bank_db` / `bankuser`** — fixed-name database and role for the bundled Example Bank subchart; not release-scoped.
- **`superset_ro`** — a read-only analytics role for Superset; optional to drop during teardown.
- **hook-delete-policy: before-hook-creation** — Helm hook annotation that causes Jobs to persist after execution (so the script must delete them explicitly).

## Cross-references

- G2P Bridge Helm chart deployment (the chart whose releases this script tears down)
- `postgres-init` subchart (creates the databases and roles that the script drops)
- `keycloak-init` subchart (creates the Keycloak client; left intact by teardown)
- Superset dashboards page (`dashboards.md`) for the complementary `remove_dashboards.py` step
- `commons-postgresql` shared Postgres instance

## Notes for synthesis

- The six-step teardown order matters: Helm uninstall must precede connection termination before `DROP DATABASE`. Entity and comparison pages for G2P Bridge should note that its databases are not Helm-managed and require out-of-band cleanup.
- The `example_bank_db` naming collision (fixed name, not release-scoped) is a notable operational hazard for multi-tenant deployments; worth surfacing in the entity page's deployment shape or rationale section.
- The Keycloak client preservation on teardown (by design) implies an implicit assumption that reinstalls reuse the same client — synthesis should note this as a stateful external dependency that survives namespace deletion.
