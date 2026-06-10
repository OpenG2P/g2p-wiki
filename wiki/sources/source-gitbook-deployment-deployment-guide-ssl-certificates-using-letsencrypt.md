---
title: Generate SSL Certificates using Letsencrypt
type: source
slug: source-gitbook-deployment-deployment-guide-ssl-certificates-using-letsencrypt
sources:
  - gitbook/deployment/deployment-guide/ssl-certificates-using-letsencrypt.md
related: []
tags:
  - deployment
  - ssl
  - letsencrypt
  - certbot
  - aws
  - route53
  - nginx
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 26f23e983c6aaf8b1ef80d40951ecb3b1799cbc3e2a5f7baf5a3a57afc707758
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/ssl-certificates-using-letsencrypt
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/ssl-certificates-using-letsencrypt.md`.

## Summary

This document describes how to generate and renew SSL certificates for OpenG2P deployments using Let's Encrypt and Certbot. It covers both manual certificate generation using DNS challenge validation and an automated approach using the AWS Route 53 plugin, which automates DNS record creation and deletion. The manual flow requires interactive DNS TXT record creation and Nginx restart on renewal; the automated Route 53 flow configures AWS CLI credentials as root and delegates DNS validation to the plugin, with systemd timer-based auto-renewal set up automatically. A rationale section explains why sandbox-specific subdomain certificates are used in some cases instead of a single wildcard.

## Key claims

- Manual certificate generation uses `certbot certonly --manual --preferred-challenges=dns` with a DNS TXT record challenge for `_acme-challenge`.
- Generated certificates are stored in `/etc/letsencrypt`.
- Manual renewal requires re-running the same certbot command and restarting Nginx (`sudo systemctl restart nginx`).
- The AWS Route 53 plugin (`python3-certbot-dns-route53`) automates DNS validation by creating and deleting Route 53 records.
- The IAM user for Route 53 automation needs `route53:ListHostedZones`, `route53:GetChange`, and `route53:ChangeResourceRecordSets` permissions.
- AWS CLI must be configured as root user on the Nginx node; credentials are set via `aws configure`.
- The Route 53 automated flow (`certbot certonly --dns-route53`) creates systemd timer (`certbot.timer`) and service (`certbot.service`) in `/lib/systemd/system` for automatic renewals.
- A post-hook for Nginx restart after renewal can be placed at `/etc/letsencrypt/renewal-hook/post/nginx-restart.sh`.
- Standard wildcard certificates (e.g., `*.openg2p.org`) only cover one subdomain level and cannot secure deeper subdomains (e.g., `app.rancher.openg2p.org`); sandbox-specific certificates are issued in those cases.

## Terminology introduced

- `_acme-challenge` — DNS TXT record required for Let's Encrypt DNS challenge validation.
- `certbot.timer` / `certbot.service` — systemd units created automatically by Certbot for scheduled certificate renewal.
- `renewal-hook/post` — Certbot directory for post-renewal hook scripts.

## Cross-references

- Nginx (web server restarted after certificate renewal)
- AWS Route 53 (DNS provider for automated DNS validation)
- AWS IAM (user with Route53FullAccess or specific record-management permissions)
- OpenG2P sandbox domain (`openg2p.sandbox.org`, `openg2p.sandbox.net`)

## Notes for synthesis

- The document uses two different example sandbox domains (`openg2p.sandbox.net` in the manual section, `openg2p.sandbox.org` in the Route 53 section) — likely both are illustrative; synthesis should not treat these as two distinct environments without corroboration.
- The `Route53FullAccess` role is mentioned in prose but the JSON policy snippet uses only three specific actions; the minimal policy is the more accurate guide for least-privilege setups.
- No mention of certificate storage paths for the Route 53 flow (presumably still `/etc/letsencrypt`); same as manual flow.
