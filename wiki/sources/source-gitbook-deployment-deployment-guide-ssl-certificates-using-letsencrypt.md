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
  - certificates
  - letsencrypt
  - certbot
  - aws
  - route53
  - dns
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 26f23e983c6aaf8b1ef80d40951ecb3b1799cbc3e2a5f7baf5a3a57afc707758
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/ssl-certificates-using-letsencrypt
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/ssl-certificates-using-letsencrypt.md` in the OpenG2P documentation repository.

## Summary

This document describes two methods for generating SSL certificates for OpenG2P deployments using Let's Encrypt and Certbot. The manual method requires DNS validation via a `_acme-challenge` TXT record and must be repeated on renewal. The automated method uses the Certbot AWS Route 53 plugin, which provisions and removes DNS records automatically using an IAM user with Route53 permissions; once issued, systemd timers handle renewals without manual intervention. The document also explains why sandbox-specific domain certificates are sometimes preferred over wildcard certificates: standard wildcards only cover a single subdomain level (e.g., `*.openg2p.org` covers `rancher.openg2p.org` but not `app.rancher.openg2p.org`).

## Key claims

- Certbot with `--preferred-challenges=dns` requires manually creating a `_acme-challenge` TXT DNS record to complete certificate issuance; renewal repeats the same command and DNS challenge.
- Generated certificates are stored in `/etc/letsencrypt`; Nginx must be restarted (`sudo systemctl restart nginx`) after manual renewal.
- The AWS Route 53 plugin (`python3-certbot-dns-route53`) automates DNS validation; it requires an IAM user with `route53:ListHostedZones`, `route53:GetChange`, and `route53:ChangeResourceRecordSets` permissions.
- AWS CLI must be configured as the root user on the Nginx node with the IAM user's access key, secret key, and default region before running Certbot with the Route 53 plugin.
- After automated certificate issuance via the Route 53 plugin, Certbot creates `certbot.timer` and `certbot.service` systemd units in `/lib/systemd/system` for automatic renewals.
- A post-renewal hook to restart Nginx can be placed at `/etc/letsencrypt/renewal-hook/post/nginx-restart.sh`.
- Wildcard certificates (`*.openg2p.org`) only cover one subdomain level; sandbox-specific certificates are issued when deeper subdomain levels (e.g., `app.rancher.openg2p.org`) require SSL coverage.

## Terminology introduced

- `_acme-challenge` — DNS TXT record required by Let's Encrypt's DNS-01 challenge to prove domain ownership.
- `certbot-dns-route53` — Certbot plugin that automates DNS-01 validation using AWS Route 53.
- `certbot.timer` / `certbot.service` — systemd units created by Certbot for automatic certificate renewal on the host.
- Sandbox-specific domain certificate — a certificate issued for a specific multi-level subdomain rather than relying on a single-level wildcard, used when deeper subdomain nesting is needed.

## Cross-references

- Nginx (web server running on the deployment node, restarted after certificate renewal)
- AWS Route 53 (DNS hosting service used for automated DNS-01 challenge)
- AWS IAM (identity management for granting Route 53 permissions to Certbot)
- AWS CLI (command-line tool configured on the Nginx node to authenticate Certbot with AWS)
- OpenG2P sandbox environment (`openg2p.sandbox.net`, `openg2p.sandbox.org` used as example domains)

## Notes for synthesis

- The document uses two slightly different example domains (`openg2p.sandbox.net` in the manual section and `openg2p.sandbox.org` in the Route 53 section); this inconsistency may reflect distinct environments or a copy-paste discrepancy and should be noted if entity pages reference specific sandbox domain names.
- The IAM policy JSON in the document is missing a closing `}` for the `Statement` array and outer object — the snippet is syntactically incomplete, though the intent is clear.
- No information is provided about certificate storage paths when using the Route 53 plugin vs. the manual method; both presumably use `/etc/letsencrypt` but this is not stated explicitly for the automated path.
