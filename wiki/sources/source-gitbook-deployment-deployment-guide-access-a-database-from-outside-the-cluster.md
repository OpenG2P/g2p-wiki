---
title: Access a Database from Outside the Cluster
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-access-a-database-from-outside-the-cluster
sources:
  - >-
    gitbook/deployment/deployment-guide/access-a-database-from-outside-the-cluster.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - database
  - postgresql
  - kubectl
  - networking
  - security
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 4b3caaaa31673cb6f76496ba11668e33db220b829be736027625b8143e399749
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/access-a-database-from-outside-the-cluster
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/access-a-database-from-outside-the-cluster.md`, part of the OpenG2P post-deployment guide series.

## Summary

This guide documents two distinct methods for accessing databases and in-cluster services from outside an OpenG2P Kubernetes cluster. Production PostgreSQL is a host install on a dedicated storage node — not an in-cluster pod — and is deliberately unreachable from laptops via direct TCP, even over Wireguard; SSH tunnelling (direct to the storage node, or via the compute node) is the required access path. For all other in-cluster services (MinIO, Redis, Kafka) and for PostgreSQL on sandbox or legacy in-cluster installs, `kubectl port-forward` is the prescribed method. The guide also documents credential locations and security rationale for keeping port 5432 off the wider private subnet.

## Key claims

- Production PostgreSQL is a **host install on the storage node**, not a Kubernetes pod, so `kubectl port-forward` cannot reach it.
- The storage node's `ufw` firewall allows port 5432 only from the compute node's IP; `pg_hba.conf` mirrors this restriction.
- Wireguard **does not** provide direct TCP access to port 5432: WG traffic is NAT'd (MASQUERADE) to the reverse-proxy's private IP, which is not in the pg_hba allow-list — connections are rejected at both firewall and pg_hba layers.
- SSH tunnel is the required path for laptop access to production PostgreSQL — either directly to the storage node or via the compute node as a hop.
- The PostgreSQL superuser password is stored at `/etc/openg2p/secrets/postgres-superuser.env` (root-owned, mode 0600) on the storage node and is also in `automation/production/setup-output/SETUP-SUMMARY.txt`.
- Per-service database users and passwords live in Kubernetes namespace secrets (e.g., `esignet-db-user`).
- For in-cluster services, `kubectl port-forward svc/<service> <local-port>:<service-port>` is the standard access pattern; the forwarding process must remain running in the foreground.
- The guide explicitly advises against opening port 5432 to the wider private or Wireguard subnet; only a specific named DBA/admin host should be added if direct access is genuinely required.

## Terminology introduced

- **Host install** — PostgreSQL running directly on the OS of the storage node, not containerised inside Kubernetes.
- **Storage node** — the dedicated host that runs production PostgreSQL; distinct from the compute node(s).
- **Compute node** — the Kubernetes compute host; the only remote host allow-listed in `pg_hba.conf` for port 5432.
- **`pg_hba.conf`** — PostgreSQL host-based authentication configuration file controlling which clients can connect and how.
- **MASQUERADE** — the iptables/Wireguard NAT rule that rewrites the source IP of WG client traffic to the reverse-proxy's private IP, causing pg_hba to reject the connection.
- **`kubectl port-forward`** — Kubernetes CLI command that tunnels traffic from a local port to a pod or service port inside the cluster.

## Cross-references

- Wireguard VPN (private subnet access layer for OpenG2P deployments)
- Rancher UI (source of the kubeconfig download)
- MinIO, Redis, Kafka (in-cluster services reachable via kubectl port-forward)
- eSignet (`esignetuser`, `esignet-db-user` secret mentioned as an example per-service credential)
- OpenG2P production installer / automation (`automation/production/setup-output/SETUP-SUMMARY.txt`)

## Notes for synthesis

- The two-method split (SSH for host-PG, kubectl for in-cluster) is architecturally significant: it implies production PostgreSQL is intentionally decoupled from Kubernetes, which affects dependency and backup design. An entity page for the production deployment topology should reflect this.
- The Wireguard NAT behaviour (MASQUERADE to reverse-proxy IP) is a subtle operational gotcha not obvious from network diagrams; worth surfacing in any deployment or networking concept page.
- Credentials stored at a fixed filesystem path (`/etc/openg2p/secrets/`) suggest a secrets management convention worth documenting if a secrets/configuration concept page exists or is created.
