---
title: OpenG2P Security Posture
type: concept
slug: concept-openg2p-security
sources:
  - raw/repos/openg2p-iam-service/README.md
  - >-
    raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - raw/repos/audit-manager/README.md
  - raw/repos/awe/README.md
  - raw/repos/keycloak-init/README.md
related:
  - concept-openg2p-platform
  - concept-iam-rbac
  - concept-audit-trail
  - entity-openg2p-iam-service
  - entity-audit-manager
  - entity-awe
  - entity-keycloak-init
tags:
  - security
  - audit
  - pentest
  - iam
  - rbac
  - compliance
  - owasp
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/README.md
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/README.md
---
## Definition

OpenG2P's security posture rests on five pillars: (1) OIDC/OAuth2 authentication delegated to Keycloak, (2) an internal RBAC service for fine-grained authorisation, (3) a centralised audit-event trail capturing every API call with a 7-year retention window, (4) third-party penetration testing with publicly available re-test results, and (5) infrastructure-layer controls including Istio mTLS, CORS enforcement, CSRF protections, and ClamAV virus scanning on HTTP ingress. An independent security assurance letter from GHSC (June 2025, see [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]]) covered four OpenG2P applications — PBMS, Social Registry, SPAR, and G2P Bridge — following OWASP and industry best-practice methodologies. The letter confirmed that identified vulnerabilities were remediated across all four applications and assigned an overall positive security rating.

## Where it appears

**Third-party penetration tests (initial tests Feb–Mar 2025; re-tests May–Jun 2025):**
- [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]] — GHSC Security Audit Assurance Letter (June 2025): covers all four applications, confirms remediation, overall positive rating
- [[source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy]] — PBMS re-test report: 15 initial vulnerabilities (0 critical, 0 high, 5 medium, 8 low, 2 informational); 13 of 15 verified remediated by re-test
- [[source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98]] — Social Registry re-test report: 20 initial vulnerabilities including Critical and High severity; full re-test conducted Jun 2025
- [[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]] — SPAR API re-test report: 3 initial vulnerabilities (2 medium, 1 informational); re-test Jun 2025 confirming remediation
- [[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]] — G2P Bridge API re-test report: 7 initial vulnerabilities (1 high, 6 medium); re-test May–Jun 2025

**IAM and token security:**
- [[entity-openg2p-iam-service]] — OAuth2 Authorization Code + OIDC login via Authlib; httponly cookies (`X-Access-Token`, `X-ID-Token`); `samesite="lax"` on staff and agent portals; role-to-permission RBAC graph with cached lookups
- [[source-gitbook-identity-and-access-management-security-controls]] — token strategy, cookie configuration, HTTP security headers, CORS policy, CSRF protection
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — Keycloak password-strength policies, brute-force detection (account lockout), MFA via OTP

**Audit trail:**
- [[entity-audit-manager]] — centralised CloudEvents 1.0 audit service; 7-year retention in monthly partitioned PostgreSQL tables
- [[source-gitbook-platform-platform-services-audit-manager-integration-with-registry-readme]] — AuditMiddleware pattern across all registry backend services

**Infrastructure security:**
- [[source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic]] — ClamAV-based virus scanning on HTTP ingress via Clammit proxy
- [[source-gitbook-operations-deployment-deployment-guide-private-access-channel]] — Private Access Channel (PAC): WireGuard VPN + Nginx + Istio gateway triplet that gates which user populations can reach which domain groups

## Variants and decisions

**Cookie vs. bearer token for portal sessions.** Browser sessions use `httponly` cookies, preventing XSS-based token theft. A deployment constraint follows: for cookie-based SSO across portal subdomains, `auth_cookie_domain` must be set to a shared parent domain (e.g., `.openg2p.org`). An alternative bearer-token-in-frontend pattern is supported for deployments that cannot unify subdomains.

**`samesite` inconsistency.** Staff and agent portals set `samesite="lax"` on auth cookies; the beneficiary portal omits `samesite`. This is a known gap noted in [[entity-openg2p-iam-service]] — it warrants review for cross-site flow safety in beneficiary-facing deployments.

**Audit delivery is fire-and-forget.** The `AuditMiddleware` uses `asyncio.create_task` — audit I/O never blocks an API call. A failed or slow Audit Manager does not surface to the end user. Operators who require guaranteed audit completeness for regulatory compliance must account for this design choice and may need compensating controls (e.g., Kafka consumer monitoring, dead-letter alerting).

**RBAC in the IAM service, not in Keycloak composite roles.** Keycloak holds role membership; the IAM service maintains its own role → permission tables with a configurable TTL cache. This gives OpenG2P fine-grained, application-specific permissions without bloating Keycloak's composite role graph.

## Related concepts

- [[concept-iam-rbac]]
- [[concept-audit-trail]]
- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
