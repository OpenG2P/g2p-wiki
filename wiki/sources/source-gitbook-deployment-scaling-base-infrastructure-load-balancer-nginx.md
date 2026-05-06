---
title: Nginx Load Balancer Installation
type: source
slug: source-gitbook-deployment-scaling-base-infrastructure-load-balancer-nginx
sources:
  - gitbook/deployment/scaling/base-infrastructure/load-balancer/nginx.md
related: []
tags:
  - deployment
  - nginx
  - load-balancer
  - reverse-proxy
  - on-prem
  - infrastructure
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: a1b989d57e8854346c4cb836f4a70e4c6b7d054d09296dc7bb4d5a94d05dee9c
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/load-balancer/nginx
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/load-balancer/nginx.md`, part of the OpenG2P deployment documentation covering base infrastructure for on-prem deployments.

## Summary

This source documents the installation and configuration of Nginx as both a reverse proxy and load balancer for OpenG2P on-premises deployments. It covers a one-time base installation from the official Nginx apt repository on Ubuntu, including security hardening headers and body-size tuning. A separate, repeatable procedure covers adding new environment-specific server configurations ("Install servers to Nginx"), which requires wildcard TLS certificates and integrates with Istio IngressGateway node ports. The guide also addresses network interface limits on AWS EC2 and explains how to control public vs. private (WireGuard VPN) access through DNS mapping.

## Key claims

- Nginx serves as both reverse proxy and load balancer for on-prem OpenG2P deployments.
- Installation uses the official Nginx apt repository with GPG-signed packages and repository pinning to prefer upstream packages over distribution-provided ones.
- `client_max_body_size` must be set to `50m` in `/etc/nginx/nginx.conf`.
- Security headers to add under Basic Settings: `server_tokens off`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-XSS-Protection: 1; mode=block`, `Strict-Transport-Security` with `max-age=31536000; includeSubDomains`, rate-limiting zone (`limit_req_zone`) at 100r/s, and `X-Content-Type-Options: nosniff`.
- SSL settings to add: `ssl_session_cache shared:SSL:10m`, `ssl_session_timeout 1h`, `ssl_stapling on`.
- The default server must be deleted (`/etc/nginx/sites-enabled/default`) after installation.
- Each environment ("sandbox") requires its own `.conf` file under `/etc/nginx/sites-available/`, created from the template at `kubernetes/nginx/server.sample.conf` in the `openg2p-deployment` repository.
- A new Listen IP address (via a new network interface on the VM) is required for every server added.
- Upstream server configuration must reference the node port of the Istio IngressGateway.
- On AWS EC2, the number of network interfaces is limited by instance type (e.g., `t3a.small` supports a maximum of 2).
- To keep an environment private (WireGuard VPN only), DNS should map to the nginx node's private IP; for public access, the public IP must be mapped in both public and private DNS.
- Session cookie security (`session_id samesite=lax secure`) and rate limiting (`limit_req zone=<sandbox_name>`) should be configured per location block in server conf files as needed.
- Wildcard TLS certificates are a prerequisite before adding servers; these can be reused across multiple server configurations.

## Terminology introduced

- **sandbox** — an environment instance within OpenG2P deployments; each sandbox gets its own Nginx server conf file (e.g., `prod-openg2p.conf`).
- **sites-available / sites-enabled** — standard Nginx directory convention used to manage active server configurations via symlinks.
- **Listen IP Address** — a distinct IP (typically on a separate network interface) assigned per server/environment in the Nginx node.
- **Istio IngressGateway node port** — the port on the Kubernetes node through which Nginx proxies traffic into the cluster's Istio service mesh.

## Cross-references

- Wildcard TLS certificate creation procedure (referenced as a prerequisite for adding servers to Nginx)
- `openg2p-deployment` GitHub repository, specifically `kubernetes/nginx/server.sample.conf` template
- Istio IngressGateway (upstream target for Nginx proxy configuration)
- WireGuard VPN (referenced as the mechanism for private environment access)
- AWS EC2 network interface limits and EC2 Network Specifications documentation

## Notes for synthesis

- The source is procedural and installation-focused; it does not describe Nginx's role in the broader OpenG2P architecture beyond "reverse proxy and load balancer for on-prem."
- The template file reference (`kubernetes/nginx/server.sample.conf`) is a link to the `openg2p-deployment` repo — synthesis of an entity page for that repo should surface this template.
- The AWS EC2 network interface caveat is noted inline but not elaborated; it may need cross-referencing with AWS-specific deployment guides already in the wiki.
- No version of Nginx is specified; the guide assumes the current stable release from nginx.org at time of execution.
