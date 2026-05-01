---
title: "Search APIs — Social Registry"
type: source
slug: source-gitbook-search-apis
sources: [gitbook/products/registry/registry/social-registry/developer-zone/api/search-apis.md]
related: []
tags: [social-registry, api, graphql, search, g2p-connect, oauth2]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/developer-zone/api/search-apis.md`, part of the OpenG2P documentation for the Social Registry developer zone.

## Summary

The Social Registry Search APIs implement the G2P Connect Registry Core APIs specification and expose search capabilities over individual and group registries. Authentication is handled via OAuth 2.0 Client Credentials Grant against a Keycloak instance. Queries are expressed in GraphQL, enabling callers to filter registrants by attributes (age, location, status), select only the fields they need, paginate with `limit`/`offset`, and sort results. The full API specification is published on Stoplight.

## Key claims

- The Search APIs conform to the G2P Connect Registry Core APIs specification (version 1.0.0).
- Authentication uses OAuth 2.0 Client Credentials Grant Type (client ID and secret) against Keycloak at `keycloak.keycloak/realms/openg2p/protocol/openid-connect/token`.
- The API uses GraphQL to process complex queries; callers receive only the fields they explicitly request.
- Supported query capabilities include: attribute-based filters (age, location, status), field selection, pagination via `limit` and `offset`, and sort order (ascending/descending by a named field).
- The complete API specification is hosted on Stoplight at `openg2p.stoplight.io/docs/openg2p-social-registry`.

## Terminology introduced

- **G2P Connect Registry Core APIs** — the upstream specification that the Search APIs implement.
- **GraphQL query parameters** — the query language used to express filters, field selection, pagination, and sorting against the Social Registry.
- **Client Credentials Grant Type** — the OAuth 2.0 flow used by the Social Registry Search API for machine-to-machine authentication.

## Cross-references

- Social Registry (SR) — the registry whose registrant data these APIs expose.
- Keycloak — the identity provider used for OAuth 2.0 token issuance.
- G2P Connect — the interoperability specification this API implements.
- Stoplight — the external platform hosting the published API specification.

## Notes for synthesis

- The Keycloak URL in the sample request uses `http://` for the Auth URI description but `https://` in the sample cURL — a minor inconsistency the source does not explain; likely the description is illustrative and the cURL reflects the actual expected scheme.
- No explicit versioning of the Search API itself is stated; only the G2P Connect spec version (1.0.0) is referenced.
- The source does not document individual endpoint paths beyond pointing to Stoplight; entity pages for Social Registry should link to the Stoplight spec rather than inline the routes.
