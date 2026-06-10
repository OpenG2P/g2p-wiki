---
title: Passing Custom User Context in Row Level Security (Apache Superset)
type: source
slug: >-
  source-gitbook-platform-platform-services-reporting-and-analytics-apache-superset-user-guides-passing-custom-user-context-in-row-level-security
sources:
  - >-
    gitbook/platform/platform-services/reporting-and-analytics/apache-superset/user-guides/passing-custom-user-context-in-row-level-security.md
related: []
tags:
  - apache-superset
  - row-level-security
  - keycloak
  - reporting
  - multi-tenancy
  - data-access-control
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 21e33dfc304efb874d20ed12b12827e6295e79e068b1d1d33cdc41b0a7b12a0b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics/apache-superset/user-guides/passing-custom-user-context-in-row-level-security
---
## Origin

GitBook page at `gitbook/platform/platform-services/reporting-and-analytics/apache-superset/user-guides/passing-custom-user-context-in-row-level-security.md`, part of the OpenG2P platform services documentation for Apache Superset.

## Summary

This guide explains how to wire Keycloak user attributes (such as district or region) into Apache Superset's Row Level Security (RLS) system so that data visibility is dynamically scoped per user at query time. The mechanism involves three moving parts: extracting custom claims from the Keycloak OAuth/OIDC response inside a subclassed `SupersetSecurityManager`, storing those claims in the Flask session, and exposing them as Jinja macros registered in `superset_config.py`. RLS filter rules on datasets then reference those macros (e.g., `district_name = '{{ district() }}'`) so every query is automatically filtered to the logged-in user's context. This eliminates the need to maintain a static role-per-partition matrix and scales to large numbers of users or data partitions.

## Key claims

- Apache Superset RLS can be made dynamic by pulling user attributes from Keycloak and injecting them into SQL filter templates via Jinja macros.
- Custom attributes (e.g., `district`, `region`, `department`) must first be defined on the Keycloak user and included in the userinfo or token response.
- Superset's security manager must be subclassed (`CustomSsoSecurityManager`) to extract these attributes from the OAuth response and store them in the Flask `session`.
- Jinja macros are registered in `superset_config.py` under `JINJA_CONTEXT_ADDONS`; `ENABLE_TEMPLATE_PROCESSING` must be set to `True`.
- RLS filter rules reference the macro directly in SQL, e.g., `district_name = '{{ district() }}'`, and the value resolves at query time to the current user's session attribute.
- Validation is done by logging in as users with different attribute values and running `SELECT '{{ district() }}' as district_value` in SQL Lab.

## Terminology introduced

- **Row Level Security (RLS)** — Superset feature that restricts which rows a user can see in a dataset by appending SQL filter clauses at query time.
- **Custom user context** — user-specific attributes (district, region, department) sourced from the authentication provider and attached to the Superset session.
- **`SupersetSecurityManager` / `CustomSsoSecurityManager`** — Superset's pluggable security manager class; subclassed to override OAuth user info extraction.
- **`JINJA_CONTEXT_ADDONS`** — `superset_config.py` dict that registers Python callables as Jinja macros available inside dataset SQL templates and RLS filters.
- **`ENABLE_TEMPLATE_PROCESSING`** — Superset feature flag that must be enabled for Jinja macros to be evaluated in SQL.

## Cross-references

- Apache Superset (reporting and analytics platform service in OpenG2P)
- Keycloak (identity and authentication provider; source of custom user attributes)
- OpenG2P platform services / reporting stack

## Notes for synthesis

- The guide is self-contained and implementation-complete; no ambiguities or gaps detected.
- The pattern shown is Keycloak-specific but the same approach generalises to any OAuth/OIDC provider that supports custom claims.
- No mention of how RLS rules interact with Superset's role-based access control (RBAC); a synthesis pass covering the full Superset security model should note this gap.
- Code snippets are illustrative Python/SQL — they are not exhaustive production configurations.
