---
title: DNS & TLS Certificates — Deployment Concepts
type: source
slug: source-gitbook-deployment-concepts-dns-and-certificates
sources:
  - gitbook/deployment/concepts/dns-and-certificates.md
related: []
tags:
  - deployment
  - dns
  - tls
  - certificates
  - networking
  - infrastructure
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: afc0dcc79ec8cfb3c9cda9501655f837c13c7070ab8cfa11206bd699a6fe41ca
source_urls:
  - 'https://docs.openg2p.org/latest/deployment/concepts/dns-and-certificates'
---
## Origin

GitBook page at `gitbook/deployment/concepts/dns-and-certificates.md`, part of the OpenG2P deployment documentation under the Concepts section.

## Summary

Every OpenG2P deployment is split into two distinct URL layers — admin/operator tools (internal, Wireguard VPN-only) and citizen-facing services (public internet) — each with radically different DNS and TLS requirements. The admin layer is fully self-contained: it uses a reserved `.openg2p.internal` TLD, a local `dnsmasq` DNS server, and a locally generated CA issuing a wildcard self-signed certificate, requiring no external domain registration or commercial certificates. Citizen-facing services require the customer to supply domain names and certificates, and the document stresses that government customers almost always provide per-FQDN certificates rather than wildcards due to security policy, CA constraints, or procurement boundaries. The document catalogues the certificate formats customers actually receive (PEM, PFX/P12, CA-bundle ZIPs, cloud-only ACM, etc.) and explains DNS-01 challenge mechanics for wildcard Let's Encrypt issuance. The overarching design principle is that infrastructure can be installed before any domain or certificate procurement is complete, with citizen-facing services added incrementally.

## Key claims

- Every OpenG2P deployment has two layers: **admin/operator** (Rancher, Keycloak admin, Grafana, Prometheus, OpenSearch) accessible only over Wireguard VPN, and **citizen-facing** (social registry portal, payments dashboard, eSignet, ODK Central) accessible over the public internet.
- The admin layer uses the ICANN-reserved `.internal` TLD (specifically `openg2p.internal`) as the default internal domain, with `dnsmasq` running on the reverse-proxy node to resolve `*.openg2p.internal` to the Wireguard private IP.
- A local CA is generated on the reverse-proxy node (10-year root, 2-year renewable leaf) and issues a wildcard `*.openg2p.internal` cert; customers distribute the CA root to admin laptops once to avoid browser warnings.
- For admin tools, the customer needs **nothing**: no domain registration, no DNS records, no commercial certificates.
- For citizen-facing services, the customer must supply hostnames and certificates; the automation accepts any common certificate format and normalises it.
- Wildcard certificates are the **exception** in government deployments, not the norm — per-FQDN or SAN certs are the primary case, due to InfoSec policy, sovereign CA constraints, procurement processes, and inter-ministry ownership boundaries.
- DNS-01 ACME validation is the only mechanism that works for Let's Encrypt wildcard certificates; it can be automated via DNS provider APIs (Cloudflare being the easiest) or done manually.
- AWS ACM certificates are not exportable and are therefore unsuitable for on-premise OpenG2P deployments.
- The split-layer design lets customers install all infrastructure before cert procurement is complete, then add citizen-facing services later without reinstalling anything.
- Certificate renewal for Let's Encrypt is automated via certbot's systemd timer and Nginx reload hook; for customer-supplied certs, renewal is manual with a Prometheus expiry monitor and Grafana alert.

## Terminology introduced

- **openg2p.internal** — the default reserved private TLD used for all admin/operator tools in an OpenG2P deployment.
- **DNS-01 challenge** — the ACME validation method that proves domain ownership via a TXT record in authoritative DNS, required for wildcard certificate issuance.
- **Per-FQDN certificate** — a TLS certificate scoped to a single fully qualified domain name, as opposed to a wildcard.
- **SAN cert (multi-SAN)** — a single TLS certificate listing multiple specific hostnames in the Subject Alternative Name extension; treated equivalent to a wildcard from the deployment perspective.
- **Local CA** — a certificate authority generated and operated locally on the reverse-proxy node, used exclusively for signing `*.openg2p.internal` certificates.
- **Admin layer / Citizen-facing layer** — the two URL/network exposure categories that structure OpenG2P DNS and TLS planning.

## Cross-references

- Three-Node Automation (deployment operations)
- Single-Node Automation (deployment automation)
- Wireguard VPN (network access layer for admin tools)
- Rancher (admin tool, operator layer)
- Keycloak (identity provider, admin and citizen-facing)
- Grafana, Prometheus, OpenSearch (monitoring dashboards, admin layer)
- Social Registry portal, Payments dashboard, eSignet, ODK Central (citizen-facing services)
- Nginx and Istio Gateway (reverse proxy and service mesh handling per-FQDN server blocks)
- certbot (Let's Encrypt client used for automated cert issuance and renewal)
- Cloudflare, Route 53, DigitalOcean, Linode, GoDaddy, Namecheap, Google Cloud DNS (DNS providers with certbot DNS-01 plugins)

## Notes for synthesis

- The document explicitly marks itself as conceptual and defers implementation details to the Three-Node Automation and Single-Node Automation pages; synthesis of entity pages for those automation components should cross-link back here for the DNS/TLS rationale.
- The claim that ICANN reserved `.internal` in 2024 is asserted without citation; entity or concept pages covering internal networking should note this and potentially verify against ICANN records.
- The document does not define exactly how the automation "normalises" certificate formats — the mechanism is referenced but not detailed here; the automation source pages should be checked for that detail.
- No mention of certificate management for multi-tenant or multi-environment deployments (e.g., staging vs. production sharing a cluster); this is a gap worth tracking.
