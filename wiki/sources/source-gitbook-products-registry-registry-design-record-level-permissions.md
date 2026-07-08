---
title: Record Level Permissions — Registry Technical Design
type: source
slug: source-gitbook-products-registry-registry-design-record-level-permissions
sources:
  - gitbook/products/registry/registry/design/record-level-permissions.md
related:
  - entity-farmer-registry
  - entity-g2p-bridge
  - entity-national-social-registry
  - entity-pbms
  - entity-registry-platform
tags:
  - registry
  - iam
  - permissions
  - data-policy
  - keycloak
  - security
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 95df4258249a6f30dd31aee326ac5b462d3962d97b5392ac3aeb6b264801b81d
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/record-level-permissions
---
## Origin

GitBook page at `products/registry/registry/design/record-level-permissions.md` in the OpenG2P documentation repository.

## Summary

This technical design document specifies record-level permissions for the OpenG2P Registry, covering two implementation tiers: a **strategic (full) solution** and a **tactical (1.2.0) solution**. Both tiers share the same data model — a `g2p_registry_data_policies` table storing JSON filter expressions — but differ in how policies travel from Registry to KeyCloak and how they are assigned to users. The strategic solution introduces a dedicated IAM-Staff-Portal-UI application with a richer user-to-policy assignment UX and stores policy assignments as KeyCloak user attributes in JSON. The tactical solution is simpler: Registry publishes policies to KeyCloak as roles with a `DP_` prefix, and a new Data Policy middleware in Registry intercepts those prefixed roles from the access token and applies the corresponding filter expressions to all SEARCH API calls. In both tiers, users have no ability to bypass or modify these filters; they are enforced at the middleware level.

## Key claims

- Record-level access control is implemented via a `g2p_registry_data_policies` table in Registry, with fields `policy_id`, `policy_mnemonic`, `policy_description`, `register_id`, `policy_type` (ALLOW or DISALLOW), and `policy_filter_expression` (JSON).
- The `policy_filter_expression` supports nested GROUP/CONDITION trees with operators `EQ`, `IN`, `GT`, `LT`, `GTE`, `LTE`, `BETWEEN` applied to named fields, with `AND`/`OR`/`NOT` grouping.
- Registry exposes three data-policy APIs: `get_policies`, `add_policy`, `remove_policy`.
- In the **tactical (1.2.0)** implementation, Registry publishes data policies to KeyCloak as roles prefixed with `DP_` (e.g., `DP_policy-1`). This prefix distinguishes them from functional roles.
- The existing privilege middleware in Registry only processes roles *without* the `DP_` prefix, preserving backward compatibility.
- A new Data Policy middleware layer processes `DP_`-prefixed roles from the access token, retrieves the matching filter expressions from `g2p_registry_data_policies`, and applies them to SEARCH API calls. Users cannot bypass these filters.
- When a user has multiple data policies, all applicable filter expressions are applied (union/intersection determined by policy configuration).
- In the **strategic** implementation, user-to-policy assignments are stored as custom user attributes in KeyCloak (not in IAM or Registry databases) in a JSON structure mapping application names to lists of policy mnemonics.
- KeyCloak protocol mappers include these user attributes in the access token, enabling Registry to read assigned policies at request time.
- The strategic implementation introduces **IAM-Staff-Portal-UI** (backed by IAM-Staff-Portal-API) as the central management portal for roles, permissions, data policies, and user assignments across applications (Farmer-Registry, National-Social-Registry, PBMS, G2P-Bridge, etc.).
- Three KeyCloak realms are in scope: Staff, Beneficiaries, Agents.

## Terminology introduced

- **Data Policy** — a named filter definition stored in `g2p_registry_data_policies` that restricts which registry records a user can access; distinct from a functional (RBAC) role.
- **`DP_` prefix** — naming convention used in the tactical implementation to mark KeyCloak roles that represent data policies rather than functional permissions.
- **Data-Policy Middleware** — a new middleware layer in the Registry platform that reads `DP_`-prefixed roles (tactical) or user-attribute policy lists (strategic) from the access token and injects filter expressions into SEARCH API calls.
- **policy\_filter\_expression** — a JSON tree structure (GROUP / CONDITION nodes) encoding the record-level filter logic for a data policy.
- **IAM-Staff-Portal-UI** — a management UI (strategic tier) for administering applications, roles, permissions, data policy definitions, and user-to-policy assignments across all OpenG2P applications.
- **User-Data-Policies** — KeyCloak user attributes (strategic tier) storing a JSON map of application → [policy mnemonics] representing which data policies a user has been assigned.

## Cross-references

- OpenG2P Registry (platform that owns `g2p_registry_data_policies`, the Data-Policy Middleware, and the SEARCH API)
- IAM platform (KeyCloak-backed identity and access management, including IAM-Staff-Portal-UI and IAM-Staff-Portal-API)
- KeyCloak (stores user-data-policy assignments as user attributes; issues access tokens carrying policy claims via protocol mappers)
- Farmer Registry (listed as an application that publishes data policies)
- National Social Registry (listed as an application that publishes data policies)
- PBMS (listed as an application in the IAM-Staff-Portal-UI applications menu)
- G2P-Bridge (listed as an application in the IAM-Staff-Portal-UI applications menu)

## Notes for synthesis

- The document explicitly separates **strategic** (aspirational, full architecture) from **tactical** (current release 1.2.0) implementations. Entity and concept pages should clearly distinguish which tier is operational vs. planned; conflating the two would be misleading.
- In the tactical tier, data policies are represented as KeyCloak *roles* (DP_ prefix), while in the strategic tier they are KeyCloak *user attributes*. This is a substantive difference in the storage and transport mechanism — worth flagging when synthesising a concept page for data policies or IAM integration.
- The document does not specify how conflicts between multiple data policies are resolved (union vs. intersection); it says "union/intersection based on policy configuration" without defining what that configuration looks like. This is a gap worth tracking.
- IAM-Staff-Portal-UI and IAM-Staff-Portal-API appear here as new components in the strategic tier; it is unclear from this document alone whether they exist in code yet or are purely design-phase.
