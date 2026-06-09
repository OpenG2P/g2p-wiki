# Interview guide — `identity-access.national-id-mosip-esignet`

> **Area:** Identity & access (Keycloak + national ID)  ·  **Status:** partial  ·  **Priority:** 10  ·  **Tacit:** yes
> _Generated 2026-06-09 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is the MOSIP + eSignet stack integrated for authentication and KYC?**

_Why it matters:_ The most common foundational-ID stack OpenG2P integrates with; intricate and version-sensitive.

_Varies by:_ country, id-system, version

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-detailed-design]]** (confidence: high) — This document specifies the design for a staff-facilitated registrant authentication feature in OpenG2P Registry Gen2, which reuses OIDC/OAuth2.0 infrastructure from the IAM service but operates independently from user login. Staff initiate authentication on behalf of a registrant (farmer, vehicle owner, etc.) from within the registry portal; the system supports multiple pluggable authentication providers (Keycloak, eSignet) selectable per register. Authentication results are stored as long-term
- **[[source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-readme]]** (confidence: high) — This document specifies the eleven-step OIDC Authorization Code flow used to authenticate registrants in the OpenG2P Registry via an embedded OIDC Widget. The Registry server, not the widget, owns the authentication transaction — it generates and persists an `AuthTransaction` object in Redis keyed by a random `state` value. The flow employs PKCE (Proof Key for Code Exchange) to ensure that only the transaction initiator can redeem the authorization code, and a `nonce` to bind the returned token 
- **[[source-gitbook-staff-portal-authentication-staff-portal]]** (confidence: high) — The Staff Portal delegates all authentication to a centralised IAM service rather than interacting directly with Keycloak or handling OAuth flows itself. When a user accesses the portal, it calls an IAM endpoint to initiate an authentication transaction, receiving a redirect URL pointing to Keycloak. The full OAuth 2.0 PKCE flow (including token exchange) is handled inside IAM, which then establishes a session and redirects the authenticated user back to the Staff Portal. Post-login, users are p

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Walk through a real MOSIP/eSignet integration — client setup, OIDC config, KYC flow, and what version mismatches caused.**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **country, id-system, version**.

## Artifacts to attach (worth more than memory)

- [ ] a sanitised eSignet/MOSIP client + OIDC config from a real site

## Why this surfaced (evidence)

- _(contradictions)_ celery-broker-rabbitmq-vs-redis

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=identity-access.national-id-mosip-esignet area=identity-access priority=10 tacit=true -->
