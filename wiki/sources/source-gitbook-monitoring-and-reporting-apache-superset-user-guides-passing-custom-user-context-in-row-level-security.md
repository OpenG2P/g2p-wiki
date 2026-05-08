---
title: Passing Custom User Context in Row Level Security (Apache Superset)
type: source
slug: >-
  source-gitbook-monitoring-and-reporting-apache-superset-user-guides-passing-custom-user-context-in-row-level-security
sources:
  - >-
    gitbook/monitoring-and-reporting/apache-superset/user-guides/passing-custom-user-context-in-row-level-security.md
related:
  - concept-monitoring-reporting
tags:
  - superset
  - row-level-security
  - keycloak
  - multi-tenancy
  - data-access-control
  - jinja
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 21e33dfc304efb874d20ed12b12827e6295e79e068b1d1d33cdc41b0a7b12a0b
source_urls:
  - >-
    https://docs.openg2p.org/latest/monitoring-and-reporting/apache-superset/user-guides/passing-custom-user-context-in-row-level-security
---
## Origin

GitBook page at `gitbook/monitoring-and-reporting/apache-superset/user-guides/passing-custom-user-context-in-row-level-security.md`, part of the Apache Superset user guides under Monitoring and Reporting.

## Summary

This guide describes how to implement dynamic Row Level Security (RLS) in Apache Superset by injecting per-user attributes sourced from Keycloak into SQL filter expressions. Rather than maintaining static role-to-row mappings, the approach uses custom claims in the authentication token (e.g., `district`, `region`) which are extracted by a custom security manager subclass, stored in the Flask session, and exposed as Jinja macros in `superset_config.py`. RLS filter rules in datasets then reference these macros (e.g., `district_name = '{{ district() }}'`) so that each query is automatically scoped to the authenticated user's context. The guide covers five implementation steps from Keycloak attribute assignment through validation.

## Key claims

- Apache Superset RLS restricts access to specific rows in a dataset, enabling multi-tenancy and data privacy enforcement.
- Custom user attributes (e.g., `district`, `region`) must be configured in Keycloak and included in the authentication token or userinfo response.
- Superset's security manager must be subclassed (`CustomSsoSecurityManager`) to extract these claims and store them in the Flask `session`.
- Jinja macros registered via `JINJA_CONTEXT_ADDONS` in `superset_config.py` expose session attributes for use in RLS filter SQL.
- The `ENABLE_TEMPLATE_PROCESSING` feature flag must be enabled for Jinja templating to work in dataset filters.
- RLS filters use Jinja syntax such as `district_name = '{{ district() }}'`, which resolves dynamically per logged-in user.
- This approach scales to environments with hundreds of data partitions or users without requiring a large static role matrix.
- Validation is done via SQL Lab by running `SELECT '{{ district() }}' as district_value` to confirm the macro resolves correctly.

## Terminology introduced

- **Row Level Security (RLS)** — Superset feature restricting which rows a user can query within a dataset, configured per-dataset with SQL filter expressions.
- **Custom user context** — Per-user attributes (e.g., district, region) sourced from the IdP and injected into the Superset session to drive dynamic RLS.
- **`SupersetSecurityManager` / `CustomSsoSecurityManager`** — The security manager class in Superset that handles OAuth user info extraction; subclassed to attach custom claims to the user session.
- **`JINJA_CONTEXT_ADDONS`** — `superset_config.py` dictionary mapping macro names to Python callables, making custom session values available in SQL templates and RLS filters.
- **`ENABLE_TEMPLATE_PROCESSING`** — Superset feature flag that must be enabled for Jinja macros to be evaluated in dataset SQL filters.

## Cross-references

- Apache Superset (monitoring and reporting platform)
- Keycloak (identity provider supplying custom user attribute claims)
- OpenG2P IAM / authentication layer (implied context for the Keycloak integration)

## Notes for synthesis

- The guide is entirely implementation-prescriptive; it does not describe the OpenG2P-specific datasets or district/region taxonomy that would be filtered. Synthesis passes for the Superset entity page should note that RLS is configured this way but should not assume which attributes are used across all deployments.
- The `district` attribute is used as the running example throughout, but the pattern generalises to any user attribute available in the Keycloak token.
- No mention of role-based vs. attribute-based RLS coexistence — unclear if both can be active simultaneously.
