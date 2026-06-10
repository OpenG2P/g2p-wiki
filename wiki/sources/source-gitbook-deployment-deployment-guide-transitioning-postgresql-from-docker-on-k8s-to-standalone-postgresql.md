---
title: Transitioning PostgreSQL From Docker on K8s to Standalone PostgreSQL
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql
sources:
  - >-
    gitbook/deployment/deployment-guide/transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql.md
related: []
tags:
  - postgresql
  - deployment
  - migration
  - kubernetes
  - database
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 07d7a2ff00e3a0a09d9dec91c0250365f5bea072456031f71b96d617c81cbdd0
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql
---
## Origin

GitBook page at `deployment/deployment-guide/transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql.md` in the OpenG2P documentation repository.

## Summary

This guide describes a six-step process for migrating a PostgreSQL database from a Kubernetes-hosted Docker container (backed by NFS storage) to an external standalone PostgreSQL instance. It covers pre-migration planning (downtime, networking, capacity), standing up the external instance (including optional HA cluster setup), taking a `pg_dump` backup from the in-cluster database, restoring that dump into the new instance with `psql`, reconfiguring OpenG2P Helm chart values in Rancher to point services at the external database, and post-migration data and performance verification. A known issue with the Odoo service is called out: because `post-init-openg2p.sh` writes `odoo.conf` only once at initial deploy, re-running the script inside the pod is required after the cutover to update the database host reference.

## Key claims

- The recommended backup tool is `pg_dump` with `-c --if-exists` flags; the restore tool is `psql` with `-f`.
- To switch a deployed service to the external DB, set `postgresql.enabled: false` and populate the `externalDatabase` block in the Helm values YAML via Rancher Apps → Installed Apps.
- After updating Helm values, the Odoo service will fail to connect because `odoo.conf` still references the old host; the fix is to exec into the pod and manually re-run `/post-init-openg2p.sh`, then restart the service.
- The `odoo.conf` file lives at `/bitnami/odoo/conf/odoo.conf` inside the pod.
- Post-migration verification should include both `pg_dump`/SQL-level data comparison and application-level performance monitoring.
- For a high-availability external DB, the guide defers to an external reference (servermania.com cluster setup docs).

## Terminology introduced

- **externalDatabase block** — Helm values section used to point an OpenG2P service at a database host outside the Kubernetes cluster; replaces the bundled `postgresql` subchart.
- **post-init-openg2p.sh** — init script that generates `odoo.conf` on first deployment; must be re-run manually when the database host changes post-deploy.

## Cross-references

- OpenG2P deployment guide for configuring an external database (referenced for steps 1–2)
- OpenG2P guide for accessing a database from outside the cluster (referenced for step 3)
- Rancher UI (Apps → Installed Apps) for Helm value editing
- Odoo service within the OpenG2P stack

## Notes for synthesis

- The guide is narrowly scoped to the Docker-on-K8s → standalone migration path; it does not cover migrating from a managed cloud RDS or other topologies.
- The HA cluster setup is delegated to a third-party reference rather than maintained in OpenG2P docs — may be a gap worth flagging.
- The Odoo `post-init-openg2p.sh` workaround is a notable operational footgun; the entity/deployment page should surface it as a known pitfall.
