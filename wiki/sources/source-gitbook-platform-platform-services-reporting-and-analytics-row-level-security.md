---
title: Passing Custom User Context in Row Level Security (Apache Superset)
type: source
slug: >-
  source-gitbook-platform-platform-services-reporting-and-analytics-row-level-security
sources:
  - >-
    gitbook/platform/platform-services/reporting-and-analytics/row-level-security.md
related: []
tags:
  - superset
  - row-level-security
  - keycloak
  - multi-tenancy
  - reporting
  - analytics
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 21e33dfc304efb874d20ed12b12827e6295e79e068b1d1d33cdc41b0a7b12a0b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics/row-level-security
---
## Origin

GitBook page at `gitbook/platform/platform-services/reporting-and-analytics/row-level-security.md`, part of the OpenG2P platform services documentation on reporting and analytics.

## Summary

This source documents how to implement dynamic Row Level Security (RLS) in Apache Superset by passing custom user attributes from Keycloak through to SQL filter expressions via Jinja templating. When a user authenticates, custom claims (such as `district` or `region`) are extracted from the OAuth/OIDC token by a subclassed Superset security manager and stored in the Flask session. A Jinja macro registered in `superset_config.py` then exposes those session values so that RLS filter rules like `district_name = '{{ district() }}'` resolve dynamically per logged-in user. This eliminates the need for a large static role matrix and scales naturally to environments with many data partitions or users.

## Key claims

- Apache Superset RLS restricts row-level data visibility and is used to enforce data privacy, security, and multi-tenancy in OpenG2P reporting.
- Custom user attributes (e.g., `district`, `region`, `department`) are assigned in Keycloak and included in the authentication token or userinfo response.
- Superset's security manager must be subclassed (`CustomSsoSecurityManager`) to extract custom claims from the OAuth response and attach them to the user session.
- A Jinja macro registered via `JINJA_CONTEXT_ADDONS` in `superset_config.py` exposes session-stored attributes for use in RLS filter SQL.
- The feature flag `ENABLE_TEMPLATE_PROCESSING: True` must be set in `superset_config.py` for Jinja macros to work in dataset filters.
- RLS filters using Jinja macros (e.g., `district_name = '{{ district() }}'`) dynamically resolve to the current user's attribute value at query time.
- Validation is done by logging in as users with different attribute values and running `SELECT '{{ district() }}' as district_value` in SQL Lab.

## Terminology introduced

- **Row Level Security (RLS)** — Superset feature that restricts which rows in a dataset are visible to a given user, configured via SQL filter expressions.
- **Custom user context** — User-specific attributes (e.g., district, region) sourced from the identity provider and passed into Superset's session for use in dynamic filters.
- **`SupersetSecurityManager` / `CustomSsoSecurityManager`** — The Superset class (and its subclass pattern) responsible for extracting OAuth/OIDC claims and populating the user session.
- **`JINJA_CONTEXT_ADDONS`** — Superset config dict that registers Python callables as Jinja macros available inside dataset SQL templates and RLS filters.
- **`ENABLE_TEMPLATE_PROCESSING`** — Superset feature flag required to activate Jinja template processing in SQL queries and RLS rules.

## Cross-references

- Apache Superset — the reporting and analytics platform where RLS is configured.
- Keycloak — the identity provider that holds and surfaces custom user attributes as OAuth/OIDC claims.
- OpenG2P platform services — reporting and analytics component that this configuration belongs to.

## Notes for synthesis

- The source is implementation-focused (step-by-step guide) rather than architectural; it does not describe how Superset itself is deployed within OpenG2P or which datasets are protected by RLS in practice.
- The pattern is generic Superset configuration, but its inclusion in OpenG2P documentation signals that multi-tenancy by geography (district/region) is a real operational requirement.
- No mention of how RLS interacts with OpenG2P's own IAM/MOSIP identity layer beyond Keycloak claims — worth flagging as a gap if an entity page for the reporting component is written.
