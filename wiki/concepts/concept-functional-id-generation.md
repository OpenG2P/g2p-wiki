---
title: Functional ID Generation
type: concept
slug: concept-functional-id-generation
sources:
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-celery
  - source-gitbook-products-registry-registry-design-functional-id-generation
  - source-gitbook-products-registry-registry-concepts
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition
  - concept-metadata-driven-registry-configuration
  - concept-registry-change-management
tags:
  - registry
  - functional-id
  - identity
  - async
  - concept
created: 2026-05-03
updated: 2026-05-03
confidence: high
---

## Definition

Functional ID Generation is an opt-in, asynchronous two-stage pipeline in OpenG2P Registry Gen 2 that assigns human-readable, domain-specific identifiers — such as `FAR-00001` or `IND-0000123456` — to registry records in addition to the system-generated UUID primary key. It is enabled per register via a configuration flag in the register's metadata row in `g2p_register_definitions`. As specified in [[source-gitbook-products-registry-registry-design-functional-id-generation]], the pipeline is asynchronous: after a record is created (via an approved change request), a Celery Beat scheduler detects records that lack a functional ID and dispatches them as background tasks to a Celery Worker, which calls the OpenG2P ID Generator service and writes the returned identifier back to the record. The ID Generator service is deployed as a conditional Helm sub-chart (`openg2p-id-generator`) and is configured with one or more named ID types, each specifying a key, a digit count, and a format prefix. UUIDs and functional IDs coexist: the UUID is the internal primary key used across all system boundaries; the functional ID is the externally visible, human-communicable identifier used in beneficiary communications, printed cards, and cross-system references. [[source-gitbook-products-registry-registry-concepts]] distinguishes Register datasets (which receive functional IDs) from Table datasets (which do not).

## Where it appears

- [[entity-farmer-registry]] — configures two ID types: `farmer` (12-digit, id-type key `farmer`) and `household` (10-digit, id-type key `household`). The ID Generator sub-chart is enabled by the base chart; the farmer extension's `values.yaml` supplies the id-type definitions.
- [[entity-national-social-registry]] — configures `individual` (12-digit, key `individual`) and `household` (10-digit, key `household`). The base chart's default `idTypes` map includes a `farmer` id-type that NSR does not use; it has no runtime effect because NSR register mnemonics are `Individual` and `Household` exclusively.
- [[entity-openg2p-registry-gen2-deployment]] — deploys the ID Generator as a conditional sub-chart (`openg2p-id-generator` v1.0.0, alias `idgenerator`, enabled via `idgenerator.enabled`). The Rancher `questions.yaml` form groups ID Generator configuration as a dedicated section. HPA is supported for API workloads that interact with the ID Generator.
- [[entity-openg2p-registry-gen2-celery]] — the Celery Beat scheduler drives the polling loop that detects PENDING functional-ID assignments; the Celery Worker executes the ID Generator call and the write-back.
- [[source-gitbook-products-registry-registry-design-functional-id-generation]] — primary design document specifying the enable-per-register flag, the two-stage async pipeline, and the ID Generator service contract.

## Variants and decisions

**UUID only vs. functional ID overlay:** By default, registry records use UUIDs as primary keys and have no functional ID. Enabling functional ID generation adds a human-readable overlay. The UUID remains the authoritative internal key; the functional ID is the public-facing identifier. Programmes that do not need human-readable IDs (e.g., purely programmatic integrations) can leave functional ID generation disabled and avoid the operational cost of running the ID Generator sub-chart.

**ID format per register:** Each register can have a distinct ID type with a different digit count and key. Farmer Registry uses separate `farmer` (12-digit) and `household` (10-digit) types; NSR uses `individual` (12-digit) and `household` (10-digit). Format is configured in Helm values for the ID Generator sub-chart, not in application code — it is an operator-controlled deployment parameter changeable without touching Python source.

**Asynchronous vs. synchronous issuance:** ID assignment is deliberately asynchronous. Records exist without functional IDs immediately after creation; IDs are assigned in a background sweep within one Celery polling interval. This avoids blocking record creation on ID Generator availability but creates a window — potentially seconds to minutes — during which a record exists with no functional ID. Implementers must handle this gap gracefully in any user-facing flow that immediately communicates an ID to a beneficiary (e.g., displaying it on a confirmation screen or printing it on a card).

**Shared `household` id-type across products:** Both Farmer Registry and NSR configure a `household` id-type with 10-digit IDs. Because each product deploys its own ID Generator sub-chart instance, ID spaces are independent per deployment — the same digit count does not imply a shared ID space. If a country deploys both products, separate ID Generator instances will issue non-overlapping household IDs only if digit ranges or prefixes are configured differently.

## Related concepts

- [[concept-metadata-driven-registry-configuration]]
- [[concept-registry-change-management]]
