---
title: Generate SSL Certificates using Letsencrypt
type: source
slug: source-gitbook-deployment-deployment-guide-ssl-certificates-using-letsencrypt
sources:
  - gitbook/deployment/deployment-guide/ssl-certificates-using-letsencrypt.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - ssl
  - tls
  - letsencrypt
  - certbot
  - sandbox
  - aws-route53
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: dc257b8e02062a143af175a683c556c6e5e50f8276a0760719cd05b52ca2eaa8
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/ssl-certificates-using-letsencrypt
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/ssl-certificates-using-letsencrypt.md`, part of the OpenG2P deployment guide.

## Summary

This guide covers obtaining and renewing TLS certificates via Let's Encrypt and Certbot for sandbox or single-node deployments. It documents two issuance paths: a manual DNS-challenge flow using `certbot certonly --manual`, and an automated flow using the AWS Route 53 plugin which handles DNS record creation/deletion automatically. The guide explicitly scopes itself to sandbox environments, noting that production deployments use customer-supplied certificates installed at the Reverse-Proxy Nginx layer instead. A key operational note explains why sandbox-specific domain certificates are sometimes issued rather than wildcard certificates: standard wildcards only cover one subdomain level and cannot secure deeper subdomains like `app.rancher.openg2p.org`.

## Key claims

- This Let's Encrypt / Certbot flow is intended for the **single-node sandbox** or self-managed cert scenarios, not production.
- In **production**, TLS uses **customer-supplied certificates installed at the Reverse-Proxy Nginx**; many regulated or government deployments must use their own CA rather than a public ACME issuer.
- Manual issuance uses `certbot certonly --agree-tos --manual --preferred-challenges=dns` with a DNS TXT record challenge; generated certs land in `/etc/letsencrypt`.
- Renewal is achieved by re-running the same `certbot certonly` command followed by a Nginx restart (`sudo systemctl restart nginx`).
- The Route 53 automated path requires an AWS IAM user with `route53:ListHostedZones`, `route53:GetChange`, and `route53:ChangeResourceRecordSets` permissions.
- AWS CLI must be configured as **root user** on the Nginx node for the Route 53 plugin to work.
- When using the Route 53 plugin, Certbot automatically creates a `certbot.timer` and `certbot.service` systemd unit for automatic renewal.
- A post-hook script at `/etc/letsencrypt/renewal-hook/post/nginx-restart.sh` can be used to restart Nginx automatically after renewal.
- Standard wildcard certificates (e.g., `*.openg2p.org`) cover only one subdomain level and cannot secure deeper paths like `app.rancher.openg2p.org`; sandbox-specific domain certs are used in those cases.

## Terminology introduced

- **DNS challenge** — ACME validation method where ownership is proved by creating a `_acme-challenge` TXT DNS record.
- **Route 53 plugin** (`python3-certbot-dns-route53`) — Certbot plugin that automates DNS challenge record management via AWS Route 53.
- **Reverse-Proxy Nginx (RP)** — the Nginx layer where customer-supplied TLS certificates are installed in production deployments.
- **sandbox-specific domain certificate** — a certificate issued for a particular subdomain rather than a wildcard, used when deeper subdomain levels must be secured.

## Cross-references

- DNS & TLS Certificates guide (referenced as the production path: `operations/deployment/deployment-guide/dns-and-certificates.md`)
- Nginx (Reverse-Proxy layer where production certs are installed)
- AWS Route 53
- Certbot / Let's Encrypt (EFF)

## Notes for synthesis

- The guide draws a clear boundary: Let's Encrypt is sandbox-only; production is customer-cert at the RP. Entity or deployment pages should reflect this two-path TLS model.
- The Route 53 IAM policy block in the source is missing a closing `}` for the `Statement` array wrapper — minor formatting issue in the source, not a functional concern.
- The guidance to run AWS CLI as **root user** is operationally significant and worth flagging in any deployment runbook derived from this source.
