---
title: Decoupled yet Registry-Aware (PBMS Feature)
type: source
slug: source-gitbook-pbms-features-decoupled-yet-registry-aware
sources:
  - gitbook/pbms/features/decoupled-yet-registry-aware.md
related:
  - entity-pbms
tags:
  - pbms
  - registry
  - eligibility
  - architecture
  - decoupling
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 39855993523864c9ef9537fa22c298e7a30e49f17e7c0b673e79bd46e3c6585b
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/features/decoupled-yet-registry-aware'
---
## Origin

GitBook page at `gitbook/pbms/features/decoupled-yet-registry-aware.md`, part of the PBMS features section.

## Summary

The OpenG2P PBMS is designed to access registries without taking ownership of them. Rather than importing or copying registry data into its own store, PBMS queries registries in place and generates beneficiary lists by applying eligibility, disbursement, and entitlement rules directly against registry data. Registries remain the authoritative source of record. To make this possible, PBMS maintains local awareness of registry schemas and metadata so it can correctly interpret and evaluate rules against external data structures.

## Key claims

- PBMS does not pull registry data into its own system; it accesses registries in a decoupled manner.
- Registries remain the single source of truth for beneficiary data.
- PBMS generates beneficiary lists by applying rules directly on registry data.
- PBMS maintains awareness of registry schemas and metadata to support rule definition and application.
- The decoupled model applies to eligibility rules, disbursement rules, and entitlement rules.

## Terminology introduced

- **Decoupled registry access** — PBMS pattern of querying a registry without internalising its data.
- **Registry-aware** — PBMS capability of holding registry schema and metadata knowledge to correctly interpret and apply rules against external registry data.
- **Beneficiary list** — output produced by PBMS when rules are applied to registry data.

## Cross-references

- PBMS (OpenG2P Programme and Beneficiary Management System)
- Social Registry (or any connected registry acting as source of truth)
- Eligibility rules engine
- Disbursement and entitlement rule definitions

## Notes for synthesis

The source is a short conceptual paragraph with no implementation detail. It establishes the architectural intent (decoupled access, registry as single source of truth) but does not describe the mechanism — e.g., how PBMS queries a registry at runtime, what API or protocol is used, or how schema metadata is stored. Synthesis of an entity page for PBMS should flag these as gaps requiring deeper source evidence.
