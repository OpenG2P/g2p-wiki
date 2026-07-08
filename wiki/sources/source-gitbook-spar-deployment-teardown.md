---
title: 'SPAR Deployment: Teardown / Uninstall'
type: source
slug: source-gitbook-spar-deployment-teardown
sources:
  - gitbook/spar/deployment/teardown.md
related:
  - concept-openg2p-deployment
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-postgres-init
  - entity-spar
tags:
  - spar
  - deployment
  - teardown
  - helm
  - postgresql
  - kubernetes
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 05e1bae1f4d83e4991e66453bc6af4be4ab89c24d076aa175121a8b58c0b227c
source_urls:
  - 'https://docs.openg2p.org/latest/spar/deployment/teardown'
---
## Origin

GitBook page at `gitbook/spar/deployment/teardown.md`, documenting complete uninstallation of a SPAR Helm release.

## Summary

`helm uninstall` alone is insufficient to fully remove a SPAR deployment because the PostgreSQL database and role live inside the shared `commons-postgresql` instance and are not owned by the Helm release. OpenG2P ships an uninstall script (`deployment/scripts/uninstall-spar.sh`) that coordinates a six-step teardown: Helm uninstall, leftover Job/Pod cleanup, Secrets/ConfigMap sweep (excluding the Keycloak client secret), Postgres database and role drop via `kubectl exec`, PVC deletion, and PV deletion. The script defaults to preserving the Keycloak client secret and the `commons-postgresql` instance itself; a `--purge-keycloak-secrets` flag opts into dropping the client secret. A mandatory `--dry-run` workflow is documented as best practice before destructive execution.

## Key claims

- `helm uninstall` does not drop the SPAR PostgreSQL database or role; these survive inside the shared `commons-postgresql` instance.
- Subchart Jobs (`postgres-init`, `keycloak-init`) and PVs with `reclaimPolicy=Retain` also linger after `helm uninstall` and must be cleaned up explicitly.
- The uninstall script drops only the database and role created by this chart's `postgres-init` (named after the Helm release, e.g. release `spar` → database `spar`, role `spar_user`).
- The `commons-postgresql` pod/instance is never deleted by the script; it is only `kubectl exec`'d into.
- The Keycloak client secret (`openg2p-spar`) carries `helm.sh/resource-policy: keep` and is excluded from the Secrets sweep by default; pass `--purge-keycloak-secrets` to also remove it.
- The Keycloak realm/client itself lives in Keycloak (not the namespace) and is not touched by teardown; `keycloak-init` is idempotent so a re-install reuses the existing realm/client.
- The script supports `--dry-run` (prints blast radius, changes nothing) and `--yes` / `-y` (non-interactive, for CI).
- Required tooling: `kubectl` with cluster-admin privileges, `helm`, `jq`, and `bash` 4+.

## Terminology introduced

- **`commons-postgresql`** — the shared PostgreSQL Helm release that SPAR's database lives inside; not owned by the SPAR Helm release.
- **`postgres-init`** — subchart Job that creates the SPAR database and role at install time; its Pod lingers after `helm uninstall`.
- **`keycloak-init`** — subchart Job that registers the SPAR client in Keycloak; idempotent, so re-install is safe without purging Keycloak state.
- **`helm.sh/resource-policy: keep`** — Helm annotation that prevents a resource from being deleted on `helm uninstall`; used on the Keycloak client secret.
- **`--purge-keycloak-secrets`** — script flag to opt into deleting the preserved Keycloak client secret.
- **`--keep-pvs`** — script flag to delete PVCs while retaining the underlying PVs.

## Cross-references

- SPAR (openg2p-spar) Helm chart and deployment model
- `commons-postgresql` shared PostgreSQL instance
- Keycloak integration (keycloak-init subchart)
- OpenG2P commons Helm chart

## Notes for synthesis

- The six-step teardown order is significant: Helm uninstall must precede the Postgres drop to avoid live connections blocking `DROP DATABASE`; the script handles connection termination before dropping.
- The preservation of the Keycloak realm/client by default means teardown is not fully reversible without manual Keycloak cleanup — worth flagging in any SPAR entity page under State and lifecycle or Deployment shape.
- No mention of Istio VirtualService/Gateway cleanup beyond what `helm uninstall` handles automatically; synthesis should check whether Istio resources need explicit teardown in practice.
