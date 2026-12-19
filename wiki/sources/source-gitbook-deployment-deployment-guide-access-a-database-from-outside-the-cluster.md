---
title: Access a Database from Outside the Cluster
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-access-a-database-from-outside-the-cluster
sources:
  - >-
    gitbook/deployment/deployment-guide/access-a-database-from-outside-the-cluster.md
related: []
tags:
  - deployment
  - postgresql
  - kubernetes
  - networking
  - operations
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 85ab688e76bce9d8b900e85142963432ae70cf59980107d0af4f5aa6980cf71a
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/access-a-database-from-outside-the-cluster
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/access-a-database-from-outside-the-cluster.md` — a post-deployment operations guide for the OpenG2P production environment.

## Summary

This guide explains how to reach in-cluster services and production PostgreSQL from an operator's laptop. Production PostgreSQL is a host install on the storage node, not an in-cluster pod, so `kubectl port-forward` cannot reach it; SSH-based access is required. The storage node's port 5432 is firewalled to the compute node's IP only, and `pg_hba.conf` enforces the same restriction, meaning Wireguard alone is insufficient for direct `psql` access. For all other in-cluster services (S3, Redis, Kafka) and for sandbox/legacy in-cluster PostgreSQL installs, `kubectl port-forward` is the standard method.

## Key claims

- Production PostgreSQL runs as a **host install on the storage node**, not as a Kubernetes pod (`*-postgresql-0`); `kubectl port-forward` will not reach it.
- Port 5432 is blocked at two layers: `ufw` allows it only from the compute node's IP; `pg_hba.conf` has a single remote rule for `<compute_ip>/32`.
- Wireguard does **not** grant direct `psql` access to port 5432 — Wireguard traffic is NAT'd (MASQUERADE) to the reverse-proxy's private IP, which is not in the allow-list; SSH tunnelling over Wireguard is required.
- Two supported SSH access patterns: (a) SSH directly to the storage node and run `sudo -u postgres psql`; (b) SSH local-port-forward to `localhost:5432` for GUI clients (pgAdmin, DBeaver).
- The PostgreSQL superuser password is stored at `/etc/openg2p/secrets/postgres-superuser.env` on the storage node (root-owned, mode `0600`) and is also printed in `automation/production/setup-output/SETUP-SUMMARY.txt`.
- Per-service database credentials (e.g., `esignetuser`) are held in Kubernetes namespace secrets (e.g., `esignet-db-user`).
- For in-cluster services (S3/Garage, Redis, Kafka) and sandbox PostgreSQL, the standard method is `kubectl -n <namespace> port-forward svc/<service> <local-port>:<service-port>`.
- The guide explicitly discourages opening port 5432 to the wider private or Wireguard subnet; if a dedicated DBA host needs direct access, add only that source to both `ufw` and `pg_hba.conf`.

## Terminology introduced

- **Host install** — PostgreSQL running directly on the OS of the storage node, as opposed to a containerised in-cluster pod.
- **Storage node** — the dedicated VM/host in the production topology that runs PostgreSQL.
- **Compute node** — the VM/host running the Kubernetes workloads; it is the only host allow-listed for direct database access.
- **`pg_hba.conf`** — PostgreSQL's host-based authentication configuration file, used here to restrict remote connections to the compute node's IP.
- **WG / Wireguard** — the VPN used for private subnet access; NATs operator traffic to the reverse-proxy IP, not the operator's WG address.

## Cross-references

- Kubernetes (kubectl / kubeconfig) — referenced for in-cluster service port-forwarding
- Rancher UI — referenced as the source for downloading the kube-config file
- Wireguard — referenced as the VPN layer for private subnet access
- pgAdmin / DBeaver — referenced as GUI client options for SSH-tunnel-based access
- OpenG2P production deployment automation (`automation/production/setup-output/SETUP-SUMMARY.txt`)
- esignet — referenced as an example service with its own per-service DB user and namespace secret

## Notes for synthesis

- The two-layer firewall model (ufw + pg_hba) for production PostgreSQL is a significant security posture detail worth carrying into any entity page for the deployment topology or the storage node.
- The Wireguard NAT behaviour (MASQUERADE to reverse-proxy IP) is a subtle operational gotcha that is not obvious from the VPN setup alone; the entity or playbook for production networking should capture this.
- The credential location (`/etc/openg2p/secrets/postgres-superuser.env`) is load-bearing operational knowledge not easily derived from code; it belongs in a deployment entity or operations playbook.
