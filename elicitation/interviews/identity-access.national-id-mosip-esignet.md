# Interview guide — `identity-access.national-id-mosip-esignet`

> **Area:** Identity & access (Keycloak + national ID)  ·  **Status:** partial  ·  **Priority:** 15  ·  **Tacit:** yes
> _Generated 2026-07-08 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How is the MOSIP + eSignet stack integrated for authentication and KYC?**

_Why it matters:_ The most common foundational-ID stack OpenG2P integrates with; intricate and version-sensitive.

_Varies by:_ country, id-system, version

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-detailed-design]]** (confidence: high) — This document is the detailed feature design for Registrant Authentication in Registry Gen2 — a staff-facilitated flow that authenticates a registrant (farmer, disabled person, vehicle owner, etc.) against a configured OIDC/OAuth2.0 provider and stores a long-lived authentication proof in the registry database. The feature reuses IAM core libraries (`OidcClient`, `TokenValidatorService`, adapter pattern) as a dependency but operates entirely independently of user login: authentication is tied to
- **[[source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-readme]]** (confidence: high) — This document describes the 11-step OIDC Authorization Code flow used to authenticate a registrant via a front-end widget embedded in the Registry. The Registry server (not the widget) owns the authentication transaction, generating PKCE parameters (`code_verifier`, `code_challenge`) and a `nonce`, storing them in Redis keyed by `state`. After the IdP authenticates the registrant and returns an authorization code, the Registry server-side callback exchanges the code for tokens, validates the ID 
- **[[concept-iam-authentication]]** (confidence: high) — OpenG2P uses a decoupled IAM architecture: authentication is delegated to an external Identity Provider (Keycloak by default) while authorization (RBAC) is handled by a dedicated `iam-service`. Three independent user channels — Staff (back-office operators), Agent (field workers), Beneficiary (programme recipients) — each have their own portal API assembled from a shared `iam-core` library. The auth flow is OAuth2 Authorization Code + PKCE implemented via Authlib, with JWT access tokens, server-

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Walk through a real MOSIP/eSignet integration — client setup, OIDC config, KYC flow, and what version mismatches caused.**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **country, id-system, version**.

## Artifacts to attach (worth more than memory)

- [ ] a sanitised eSignet/MOSIP client + OIDC config from a real site

## Why this surfaced (evidence)

- _(research-queue)_ tables-version-history
- _(contradictions)_ iam-server-side-session-existence

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=identity-access.national-id-mosip-esignet area=identity-access priority=15 tacit=true -->
