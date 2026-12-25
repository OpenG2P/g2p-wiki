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
  - kubernetes
  - postgresql
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 37ecacb70b13192fc9b9b18d16cd95d680342ad229105e578832549bdcb3f782
source_urls:
  - https://docs.openg2p.org/products/spar/deployment/teardown
---
## Origin

GitBook page at `gitbook/spar/deployment/teardown.md`, documenting the procedure for completely uninstalling a SPAR Helm release.

## Summary

`helm uninstall` alone is insufficient to fully remove SPAR because the PostgreSQL database and role live in a shared `commons-postgresql` instance outside Helm's ownership, and subchart Jobs and retained PVs also survive. The SPAR repository ships an uninstall script ([`deployment/scripts/uninstall-spar.sh`](https://github.com/OpenG2P/spar/blob/develop/deployment/scripts/uninstall-spar.sh)) that performs the complete teardown in a safe, ordered sequence. The script supports a `--dry-run` mode that prints the full blast radius without making changes, an interactive confirmation prompt (requiring the user to type the release name), and a `--yes` flag for non-interactive CI use.

## Key claims

- `helm uninstall` removes SPAR workloads, services, Helm-owned secrets/configmaps, Istio virtualservices/gateways, but does **not** drop the Postgres database or role.
- The `postgres-init` subchart Job and its Pods linger after `helm uninstall` and must be deleted separately.
- The uninstall script deletes, in order: Helm release, leftover Jobs/Pods, leftover Secrets/ConfigMaps labelled with the release, the Postgres database and role (via `kubectl exec` into the Postgres pod), PVCs, and retained PVs.
- The database name and role name are derived from the release name (e.g., release `spar` → database `spar`, role `spar_user`).
- The script does **not** delete the `commons-postgresql` pod/instance; it only drops SPAR's own database and role.
- Dry-run mode (`--dry-run`) prints all planned actions without applying any changes.
- Non-interactive mode is available via `--yes` / `-y` for CI pipelines.
- Prerequisites: `kubectl` with cluster-admin privileges, `helm`, `jq`, and bash 4+.
- `--keep-pvs` flag allows PVCs to be deleted while preserving the underlying PVs.

## Terminology introduced

- **`commons-postgresql`** — the shared PostgreSQL Helm release that hosts databases for multiple OpenG2P components; SPAR does not own it.
- **`postgres-init`** — a subchart Job that creates SPAR's database and role during installation; it must be cleaned up manually on teardown.
- **`reclaimPolicy=Retain`** — Kubernetes PV reclaim policy that leaves PVs in `Released` state after PVC deletion, requiring explicit cleanup.

## Cross-references

- SPAR deployment (Helm charts / install procedure)
- commons-postgresql (shared database instance)
- Kubernetes (cluster runtime)
- Istio (virtualservices/gateways removed by `helm uninstall`)

## Notes for synthesis

- The teardown script is the canonical reference for what SPAR "owns" at the infrastructure level versus what is shared. This is useful for the entity page's Deployment shape and Dependencies sections.
- The fact that the Postgres database and role survive `helm uninstall` is a non-obvious operational gotcha worth surfacing prominently in any entity or playbook page covering SPAR deployment lifecycle.
- The ordered teardown sequence (workloads → jobs → secrets → DB → PVCs → PVs) implies dependencies that are not visible from the Helm chart alone.
