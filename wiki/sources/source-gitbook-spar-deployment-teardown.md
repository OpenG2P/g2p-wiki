---
title: 'SPAR Deployment: Teardown / Uninstall'
type: source
slug: source-gitbook-spar-deployment-teardown
sources:
  - gitbook/spar/deployment/teardown.md
related: []
tags:
  - spar
  - deployment
  - teardown
  - helm
  - postgresql
  - kubernetes
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 05135c2465ac0eb09216e009779822648024f501aca52b0929601ec3dcd2c54e
source_urls:
  - 'https://docs.openg2p.org/latest/spar/deployment/teardown'
---
## Origin

GitBook page at `gitbook/spar/deployment/teardown.md`, documenting the procedure for completely uninstalling a SPAR Helm release.

## Summary

`helm uninstall` alone does not fully remove a SPAR deployment: the PostgreSQL database and role created by the `postgres-init` subchart survive inside the shared `commons-postgresql` instance because they are not owned by the Helm release. Leftover subchart Jobs, Pods, labelled Secrets/ConfigMaps, PVCs, and retained PVs also persist. The repository ships an uninstall script (`deployment/scripts/uninstall-spar.sh`) that automates all six cleanup steps in the correct order, including `kubectl exec`-based `DROP DATABASE` / `DROP ROLE` against the shared Postgres instance. The script supports dry-run mode, an explicit release-name confirmation prompt, and a `--yes` flag for CI use. It never touches the `commons-postgresql` pod itself or any database owned by other components.

## Key claims

- `helm uninstall` removes SPAR workloads but does **not** drop the Postgres database or role; those live in the shared `commons-postgresql` instance outside Helm ownership.
- The `postgres-init` subchart Job and its Pods, plus any Secrets/ConfigMaps labelled `app.kubernetes.io/instance=<release>`, linger after `helm uninstall` and must be cleaned explicitly.
- The uninstall script performs six ordered steps: `helm uninstall`, delete leftover Jobs/Pods, sweep labelled Secrets/ConfigMaps, drop the Postgres database and role via `kubectl exec`, delete PVCs, delete bound PVs.
- The Postgres database name and role are derived from the release name (e.g., release `spar` → database `spar`, role `spar_user`).
- The script's `--dry-run` flag prints all planned actions without making any changes.
- The `--yes` / `-y` flag skips the interactive release-name confirmation, enabling non-interactive CI use.
- Tool prerequisites are `kubectl` (with cluster-admin rights), `helm`, `jq`, and `bash` 4+.
- `--keep-pvs` allows PVCs to be deleted while retaining PVs (relevant for `reclaimPolicy=Retain` volumes).

## Terminology introduced

- **commons-postgresql** — the shared PostgreSQL Helm release that hosts databases for multiple OpenG2P components; not owned by the SPAR Helm release.
- **postgres-init** — a subchart Job that creates the SPAR-specific database and role at install time; its resources linger after `helm uninstall`.
- **uninstall-spar.sh** — the repository-provided script at `deployment/scripts/uninstall-spar.sh` that performs full teardown beyond `helm uninstall`.
- **`--keep-pvs`** — flag to retain PersistentVolumes while deleting PersistentVolumeClaims.

## Cross-references

- SPAR (the product/module being torn down)
- commons-postgresql (shared Postgres instance; also referenced in SPAR deployment and Keycloak-client pages)
- postgres-init (subchart job; also referenced in SPAR Helm chart deployment docs)
- Kubernetes / kubectl (required tooling)
- Helm (release management)
- Istio (VirtualServices and Gateways are removed by `helm uninstall`)

## Notes for synthesis

- The teardown doc implicitly confirms that `commons-postgresql` is a shared, persistent dependency across OpenG2P components — entity pages for SPAR and commons-postgresql should reflect this ownership boundary.
- The six-step cleanup sequence is a meaningful design pattern: Helm-owned resources first, then exec-based DB cleanup, then storage. Worth capturing in the SPAR entity's deployment-shape or rationale section.
- No mention of Keycloak client cleanup or any IAM/OIDC teardown steps — it is unclear whether those are handled elsewhere or simply not required. Flag as a gap for synthesis.
