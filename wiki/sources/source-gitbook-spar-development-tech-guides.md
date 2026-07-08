---
title: 'SPAR Tech Guides: Persistent Entities, FA/ID Strategies, and Data Model'
type: source
slug: source-gitbook-spar-development-tech-guides
sources:
  - gitbook/spar/development/tech-guides.md
related:
  - entity-openg2p-deployment
  - entity-spar
tags:
  - spar
  - data-model
  - financial-address
  - strategy
  - mapper
  - beneficiary-portal
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 3744caadda9404f792ad0d12c160ee732e0197563420cec0392d1a6e085e161e
source_urls:
  - 'https://docs.openg2p.org/latest/spar/development/tech-guides'
---
## Origin

GitBook page at `gitbook/spar/development/tech-guides.md`, part of the SPAR development documentation.

## Summary

This page documents the persistent data entities in two SPAR API packages — `openg2p-spar-mapper-partner-api` and `openg2p-spar-bene-portal-api` — and defines the FA/ID Strategy mechanism. The `id_fa_mappings` table stores the core beneficiary ID-to-Financial Address mapping, with `id_value` constructed via a configurable strategy and `fa_value` representing the full payment-ready financial address. The beneficiary portal uses a configurable `dfsp_levels` / `dfsp_level_values` hierarchy to drive its UI for capturing financial address inputs, though from v2.0 this was simplified to three fixed entity types (BANK, BRANCH, WALLET-PROVIDER) in `openg2p-spar-models`. The Strategy mechanism is central: each strategy holds a Python format string to construct a stored FA/ID string from fields, and a named-capture regex to deconstruct it back — strategies must be treated as append-only and immutable once data has been stored against them.

## Key claims

- `id_fa_mappings.id_value` is the beneficiary ID that travels in the G2P chain; it is constructed from login-provider auth claims (e.g. OIDC `sub`, `iss`) or via a bank-supplied construction strategy.
- `id_fa_mappings.fa_value` must be the full account details sufficient to execute a payment transaction on the National Clearing Network.
- `id_fa_mappings.additional_info` stores the `strategy_id` used to construct the `fa_value`, enabling correct deconstruction on resolve.
- The `dfsp_levels` / `dfsp_level_values` tables implement a configurable hierarchy for financial service providers; from v2.0 this is simplified to BANK, BRANCH, and WALLET-PROVIDER in `openg2p-spar-models`.
- The `login_providers` table lists configured OIDC/OAuth2.0 providers; the UI uses `get_login_providers` to render login buttons and redirect URLs.
- A Strategy row has `construct_strategy` (Python format string) and `deconstruct_strategy` (named-capture regex); the two are mirrors of each other and must remain consistent.
- Strategy `id` integers must be stable and identical across all environments because partner systems reference them by integer.
- Strategies are immutable once used — deleting or editing a strategy after data exists will break `resolve` for all FAs stored with it; evolution requires adding a new strategy with a new `id`.
- A standard SPAR install seeds four strategies (ids 1–4): one `ID` strategy (Keycloak) and three `FA` strategies (Bank, Email wallet, Phone/mobile wallet), provisioned by the Helm chart.
- The link/update API flow: receive `fa.strategy_id` → construct and store FA string → record `strategy_id` in `additional_info`; on resolve: read `strategy_id` → deconstruct stored string → return structured fields.

## Terminology introduced

- **id_value** — the beneficiary ID used in the G2P disbursement chain; the key in the ID-FA mapping.
- **fa_value** — Financial Address; a single string containing all details needed to credit a beneficiary via the National Clearing Network.
- **construct_strategy** — a Python format string that converts structured FA/ID fields into the single stored string.
- **deconstruct_strategy** — a named-capture regex that parses the stored string back into structured fields.
- **strategy_id** — integer primary key of a strategy row; referenced by partner systems and stored in `additional_info` of each mapping.
- **dfsp_levels** — configurable table defining the hierarchy of financial service provider attribute levels (e.g. Bank → Branch → Account).
- **dfsp_level_values** — configurable table of actual values (e.g. specific banks, branches) for each level.
- **login_providers** — table of configured OIDC/OAuth2.0 identity providers used for beneficiary authentication in the self-service portal.
- **DFSP** — Digital Financial Service Provider; umbrella term for banks and wallet providers in the SPAR context.

## Cross-references

- SPAR Mapper Partner API (`openg2p-spar-mapper-partner-api`)
- SPAR Beneficiary Portal API (`openg2p-spar-bene-portal-api`)
- `openg2p-spar-models` package (authoritative schema from v2.0 onward)
- SPAR Helm chart (seeds default strategies and reference data)
- SPAR API Reference (`gitbook/spar/development/api-reference.md`)
- SPAR Deployment Helm Charts guide (`gitbook/spar/deployment/helm-charts.md`)
- Keycloak (referenced as the default login provider / ID strategy)
- National Clearing Network (referenced as the payment rail that `fa_value` must be sufficient for)

## Notes for synthesis

- The `dfsp_levels` / `dfsp_level_values` schema described here is explicitly marked as pre-v2.0 "conceptual background"; the authoritative current schema is in `openg2p-spar-models`. Entity synthesis should defer to that package for the live schema and note the deprecation.
- The Strategy mechanism is a critical operational constraint: the append-only/immutable rule for strategies is a data integrity invariant, not merely a convention. Entity and playbook pages covering SPAR deployment should surface this prominently.
- The source does not specify which table or package owns the `strategy` table itself — it is referenced by both the Mapper Partner API and the Beneficiary Portal API, so it may live in a shared models package.
- Default strategy ids 1–4 being seeded by Helm implies that multi-environment setups require Helm chart alignment to avoid id drift — worth flagging in deployment playbooks.
