---
title: 'G2P Bridge: Teardown / Uninstall'
type: source
slug: source-gitbook-g2p-bridge-deployment-teardown
sources:
  - gitbook/g2p-bridge/deployment/teardown.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-pbms
  - entity-postgres-init
tags:
  - g2p-bridge
  - deployment
  - teardown
  - kubernetes
  - helm
  - postgresql
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: da32760de9f026c2bf9409984301811a4dc80a6324cd941d988a2b6667917870
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/deployment/teardown'
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/teardown.md`, documenting the complete uninstall procedure for a G2P Bridge Helm release.

## Summary

`helm uninstall` alone is insufficient for fully removing a G2P Bridge deployment because PostgreSQL databases/roles, hook Jobs, retained PVs, and leftover Secrets/ConfigMaps all survive outside Helm's ownership. The repository ships `deployment/scripts/uninstall-bridge.sh` to handle the full teardown sequence safely. The script operates in six ordered steps: Helm uninstall, hook Job cleanup, label-scoped Secret/ConfigMap sweep, Postgres database and role drops (via `kubectl exec`), PVC deletion, and PV deletion. A `--dry-run` flag prints the full blast radius without making changes; `--yes` enables non-interactive CI use. Notably, the script never touches the shared `commons-postgresql` pod, leaves `registry_db` and `pbms_db` intact, and preserves the Keycloak realm/client since `keycloak-init` is idempotent. Superset dashboards require separate removal via `remove_dashboards.py`.

## Key claims

- `helm uninstall` does not drop the PostgreSQL database or role — they live in the shared `commons-postgresql` instance and survive the release deletion.
- Hook Jobs (`postgres-init`, `keycloak-init`) linger after uninstall due to `hook-delete-policy: before-hook-creation`; the uninstall script removes them.
- The script drops only the databases it created: the release-scoped database (e.g., `g2p_bridge`) and `example_bank_db` — it does not touch `registry_db` or `pbms_db`.
- `example_bank_db` and `bankuser` are fixed (non-release-scoped) names; if multiple Bridge releases share one Postgres, `--keep-example-bank-db` must be passed to avoid affecting other releases.
- The Keycloak realm/client (`g2p-bridge`) is intentionally left intact because `keycloak-init` is idempotent and a reinstall will reuse it.
- PVs with `reclaimPolicy=Retain` transition to `Released` state after PVC deletion and must be explicitly deleted; `--keep-pvs` skips PV deletion while still removing PVCs.
- The `--drop-superset-ro` flag optionally drops the `superset_ro` analytics role and its Secret; without it, they are preserved for reinstall.
- Superset dashboards are stored in Superset's metadata DB and are not removed by the uninstall script — removal requires running `remove_dashboards.py` in the Superset pod.
- The script requires `kubectl` with cluster-admin privileges, `helm`, and `bash` 4+.

## Terminology introduced

- **`commons-postgresql`** — the shared PostgreSQL Helm release that hosts databases for multiple OpenG2P components; the uninstall script execs into it rather than deleting it.
- **`postgres-init` / `keycloak-init`** — Helm subchart hook Jobs that initialise the database and Keycloak client respectively; they persist after install due to their hook-delete policy.
- **`hook-delete-policy: before-hook-creation`** — Helm hook annotation that keeps a Job around after it completes, only cleaning it up before the next hook run.
- **`superset_ro`** — a read-only analytics role created for Superset integration; optionally dropped via `--drop-superset-ro`.
- **`example_bank_db` / `bankuser`** — fixed-name database and role for the bundled Example Bank component, shared across all Bridge releases on a given Postgres instance.

## Cross-references

- G2P Bridge deployment (Helm chart, `postgres-init`, `keycloak-init`)
- Example Bank (bundled component sharing `example_bank_db`)
- commons-postgresql (shared PostgreSQL instance)
- Superset dashboards integration (`remove_dashboards.py`, `dashboards.md`)
- OpenG2P Social Registry (`registry_db`)
- PBMS (`pbms_db`)

## Notes for synthesis

- The explicit carve-out of `registry_db` and `pbms_db` from the drop list confirms that G2P Bridge shares its `commons-postgresql` instance with the Social Registry and PBMS components — a cross-component dependency worth capturing in entity pages for those systems.
- The Keycloak client preservation rationale (idempotent `keycloak-init`) implies the init Job is safe to re-run on reinstall without manual Keycloak cleanup — worth noting in any entity page covering G2P Bridge's auth setup.
- The fixed naming of `example_bank_db`/`bankuser` is a latent footgun in multi-tenant deployments; synthesis of a G2P Bridge entity page should flag this under known operational risks.
