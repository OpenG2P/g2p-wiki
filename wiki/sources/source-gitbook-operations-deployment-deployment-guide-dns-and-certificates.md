---
title: 'Source: DNS & TLS Certificates (Deployment Guide)'
type: source
slug: source-gitbook-operations-deployment-deployment-guide-dns-and-certificates
sources:
  - gitbook/operations/deployment/deployment-guide/dns-and-certificates.md
related:
  - entity-openg2p-deployment
tags:
  - dns
  - tls
  - certificates
  - deployment
  - infrastructure
  - operations
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: db2a0709d89dae76fde1eb440a509e9339d96fe3a488fc424276531f1117cd2c
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/deployment-guide/dns-and-certificates
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/dns-and-certificates.md`, part of the OpenG2P operations deployment guide.

## Summary

This page is a field guide for the cert team and deployer covering the realities of DNS and TLS certificate procurement in government OpenG2P deployments. It describes the two-layer URL architecture (admin/operator vs citizen-facing) unified under a single wildcard cert, explains why cert procurement takes so long in government contexts, and catalogues the hostname patterns, cert formats, and wildcard-vs-per-FQDN trade-offs teams actually encounter. The page also documents the DNS-01 challenge flow for Let's Encrypt wildcards and explicitly advises against using Let's Encrypt in production (commercial or sovereign CA required).

## Key claims

- Every OpenG2P deployment has two URL layers — admin/operator (VPN-only) and citizen-facing (public internet) — both covered by a single wildcard cert (`*.<your-domain>`).
- What distinguishes the two layers is the IP the DNS A-records point at and the firewall posture, not separate certificates.
- The automation defaults to a single wildcard cert covering both admin and citizen hostnames.
- Per-FQDN mode is supported for the Rancher admin hostname via `tls_rancher_cert`; per-environment service hostnames (Keycloak, MinIO, Superset, etc.) still require the wildcard.
- Let's Encrypt wildcards require DNS-01 validation; HTTP-01 cannot issue wildcards.
- AWS ACM certificates cannot be exported and are incompatible with OpenG2P deployments.
- The installer auto-detects PEM (fullchain+key or separate cert+chain+key), PFX/P12 (with password), and ZIP bundles.
- Production deployments should use a commercial CA or national/sovereign CA, not Let's Encrypt.
- Moving DNS hosting to Cloudflare (free tier) is the practical shortcut for sandbox/PoC wildcard certs via `dns-cloudflare` certbot plugin.

## Terminology introduced

- **DNS-01 challenge** — the ACME validation method that creates a TXT record in DNS; the only option for Let's Encrypt wildcard certificates.
- **Per-FQDN cert** — a certificate issued for a single fully-qualified domain name, as opposed to a wildcard.
- **Multi-SAN cert** — a single certificate listing multiple specific hostnames; treated equivalently to a wildcard from the deployment's perspective.
- **tls_rancher_cert** — automation config key to set an explicit per-FQDN cert for the Rancher admin hostname.
- **tls_wildcard_cert** — automation config key for the wildcard certificate covering all per-environment service hostnames.
- **Private access channel** — the VPN-gated network path used by admin/operator hostnames.

## Cross-references

- OpenG2P deployment architecture (admin vs citizen channels, single wildcard cert rationale)
- Prerequisites & Procurement page (production checklist)
- Private access channel page (Wireguard VPN setup)
- Rancher (cluster management, admin hostname)
- Keycloak, MinIO, Superset, eSignet, ODK Central (services covered by wildcard)
- prod-config.example.yaml (schema for tls_rancher_cert / tls_wildcard_cert)
- Cloudflare, Route 53, Let's Encrypt / certbot (external DNS and CA tooling referenced)

## Notes for synthesis

- The page explicitly cross-references two sibling pages (Prerequisites & Procurement, Deployment Architecture) that carry the normative requirements; this page is deliberately descriptive/advisory rather than prescriptive.
- The warning that AWS ACM certificates "can't be exported and won't work" is a strong operational constraint worth surfacing in any entity page covering deployment tooling.
- The per-FQDN limitation (only covers Rancher; other services still need wildcard) is a non-obvious constraint — entity pages covering deployment configuration should flag it.
- The practical advice to move DNS to Cloudflare for sandbox/PoC is an opinionated recommendation, not a platform requirement.
