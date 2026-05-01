---
title: "G2P Registry Datashare: RabbitMQ"
type: source
slug: source-gitbook-g2p-registry-datashare-rabbitmq
sources:
  - gitbook/products/registry/registry/social-registry/developer-zone/odoo-modules/g2p-registry-datashare-rabbitmq.md
related: []
tags:
  - registry
  - rabbitmq
  - datashare
  - odoo
  - integration
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/developer-zone/odoo-modules/g2p-registry-datashare-rabbitmq.md`, documenting the `g2p_registry_datashare_rabbitmq` Odoo module in the openg2p-registry repository.

## Summary

The `g2p_registry_datashare_rabbitmq` module extends the OpenG2P Social Registry to publish registrant data to external systems in real time via RabbitMQ. When a `res.partner` record marked as a registrant is created or updated, the module loops through all active configurations and pushes the data to the configured RabbitMQ exchange and routing key. Before publishing, data can be transformed using a configurable JQ expression, enabling per-consumer payload shaping. Multiple independent configurations can coexist, each pointing to a different exchange or routing key, and individual configurations can be toggled active or inactive at runtime.

## Key claims

- The module is named `g2p_registry_datashare_rabbitmq` and is built on the Odoo platform.
- It publishes data from the `res.partner` model (Social Registry) to RabbitMQ on every create and write operation.
- Only records with `is_registrant=True` are published; non-registrant partner changes are silently skipped.
- Data transformation is applied via configurable JQ expressions using the `jq` Python library; the default expression is `{}`.
- RabbitMQ connectivity is implemented using the `pika` Python library via a `_connect_to_rabbitmq()` method.
- The model `g2p.datashare.config.rabbitmq` stores connection parameters (host, port, username, password, vhost), routing settings (exchange, routing key), an optional JQ transform, and an active/inactive toggle.
- Multiple configurations with `data_source = "registry"` can be active simultaneously, allowing fan-out to multiple downstream consumers.
- An `id_type` field controls which registrant ID type is included in the payload; the resolved value is accessible as `reg_id_value` within the JQ expression.
- Configuration is managed via `Settings > RabbitMQ Datashare` in the Odoo UI.
- Source code lives in the `openg2p-registry` GitHub repository under `github.com/openg2p`.

## Terminology introduced

- **`g2p_registry_datashare_rabbitmq`** — the Odoo module name for the RabbitMQ datashare integration.
- **`g2p.datashare.config.rabbitmq`** — the Odoo model that holds a single RabbitMQ publish configuration (connection, routing, JQ transform).
- **`data_source`** — a field on the config model that scopes which source triggers the publish; the value `"registry"` targets Social Registry records.
- **`transform_data_jq`** — a per-config JQ filter expression applied to the outgoing payload before publishing.
- **`reg_id_value`** — the JQ-accessible variable containing the resolved registrant ID value for the ID type selected in `id_type`.
- **`_push_to_rabbitmq()`** — the `res.partner` method invoked on create/write to dispatch data to all active configurations.

## Cross-references

- Social Registry (the `res.partner`-based registrant store that acts as the data source)
- RabbitMQ (external message broker receiving published data)
- OpenG2P Registry repository (`openg2p-registry` on GitHub)
- JQ (jqlang.github.io/jq) — external transformation library used for payload shaping
- `pika` — Python AMQP client library used for RabbitMQ connectivity

## Notes for synthesis

- The source code link in the GitBook page points to `openg2p-vci` (typo in the source) but the text states `openg2p-registry`; the correct repository is likely `openg2p-registry`. Flag this inconsistency when building the entity page.
- The document does not describe error handling for failed RabbitMQ connections or failed JQ evaluations; synthesis should note this as a gap.
- No schema is given for the full default payload sent to RabbitMQ before JQ transformation; the entity/concept synthesis pass should cross-reference the `res.partner` model definition for field details.
