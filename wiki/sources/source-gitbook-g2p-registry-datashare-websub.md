---
title: "G2P Registry Datashare: WebSub"
type: source
slug: source-gitbook-g2p-registry-datashare-websub
sources: [gitbook/products/registry/registry/social-registry/developer-zone/odoo-modules/g2p-registry-datashare-websub.md]
related: []
tags: [registry, datashare, websub, odoo, social-registry]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/developer-zone/odoo-modules/g2p-registry-datashare-websub.md`, documenting the `g2p_registry_datashare_websub` Odoo module.

## Summary

This source documents the `g2p_registry_datashare_websub` Odoo module, which enables the Social Registry to push data to external partners via a WebSub hub. The module automatically publishes datashare configurations to WebSub when config records are created, and automatically publishes event data whenever relevant events are raised. Each datashare configuration is unique per partner-and-event-type combination. Data can be transformed before sending using JQ expressions, and payloads can be signed or encrypted via a configurable encryption provider. The module authenticates to the WebSub hub using Keycloak OAuth2 client credentials.

## Key claims

- The module name is `g2p_registry_datashare_websub`, built on Odoo.
- It shares Registry data to external partners via WebSub (publish/subscribe protocol).
- Configuration is automatically synced to WebSub on record creation; a manual sync action also exists.
- Event data is automatically published to WebSub when an event is raised; a manual publish button is also available.
- Each datashare config is unique for the combination of `partner_id` + `event_type`.
- `partner_id` must exactly match the Keycloak client ID of the receiving partner.
- Data transformation is applied via a JQ expression (`transform_data_jq`); available fields include `web_base_url`, `publisher`, `curr_datetime`, `data`, `record_data`, and `extra_fields`.
- A condition JQ expression (`condition_jq`) controls whether a record should be published; default is `true`.
- The WebSub topic name is constructed as `{partner_id}{topic_joiner}{event_type}` (default joiner is `/`).
- The `encryption_provider_id` field selects the encryption provider for JWT signing; leaving it blank uses the system default (which may be MOSIP Keymanager or a custom provider).
- The publisher authenticates to WebSub using its own Keycloak client credentials (`websub_auth_client_id` / `websub_auth_client_secret`), not the partner's credentials.
- Default WebSub Hub URL is `http://websub/hub` (K8s internal service URL).
- Default auth grant type is `client_credentials`; default API timeout is 10 seconds.
- Setting `active` to off disables automatic publishing but still allows manual publish.
- Source code is at `https://github.com/OpenG2P/openg2p-registry/tree/17.0-develop/g2p_registry_datashare_websub`.

## Terminology introduced

- **WebSub** — a publish/subscribe protocol used to push Registry event data to external partners.
- **Datashare config** — an Odoo configuration record that pairs a partner with an event type and defines how data is transformed and published.
- **`transform_data_jq`** — a JQ filter expression applied to the record before sending to the partner.
- **`condition_jq`** — a JQ expression that gates whether a record is published for a given event.
- **Topic joiner** — a separator string used to construct the WebSub topic name from `partner_id` and `event_type`.
- **Encryption Provider** — a pluggable component (default: MOSIP Keymanager) used for JWT signing and encryption of outgoing payloads.

## Cross-references

- Social Registry (the publishing system / Odoo application)
- WebSub hub (external pub/sub infrastructure, referenced at K8s-internal URL `http://websub/hub`)
- Keycloak (OAuth2 token endpoint for both publisher authentication and partner identity)
- MOSIP Keymanager (default encryption provider for JWT signing)
- Data Sharing with WebSub feature documentation (referenced as `../../features/data-share/data-sharing-websub/`)
- `openg2p-registry` GitHub repository, branch `17.0-develop`

## Notes for synthesis

- The `data` field available in the JQ transform context is described as "only the part of the data that is changed" with a note "TODO: elaborate" — this field's exact semantics are underspecified in this source.
- The `condition_jq` field is marked "for advanced usage only" with no further elaboration — synthesis passes should flag this as a gap if behavioural detail is needed.
- The `extra_fields` table (additional computed fields such as signed JWTs) is mentioned but not elaborated; no schema for its entries is given.
- The source does not specify which Odoo models or database tables back the configuration; an entity page should pull that from the source code.
