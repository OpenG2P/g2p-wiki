---
title: SPAR README (GitBook)
type: source
slug: source-gitbook-spar-readme
sources:
  - gitbook/spar/README.md
related:
  - entity-spar
tags:
  - spar
  - financial-address
  - id-account-mapper
  - g2p-connect
  - dpi
  - cash-transfer
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 33735763b7836225d96448ac5ca2ad7c3042e4f1d33f063fb41bcffbb5749c79
source_urls:
  - 'https://docs.openg2p.org/latest/spar'
---
## Origin

GitBook documentation page at `gitbook/spar/README.md` — the top-level README for the SPAR (Social Payments Account Registry) module in the OpenG2P documentation.

## Summary

SPAR is an OpenG2P module that extends the concept of an ID Account Mapper by maintaining mappings between beneficiary IDs and Financial Addresses (bank account details, mobile wallet numbers, etc.) to support cash transfers in social benefit delivery. It is designed for contexts where full FSP integration with a national ID Account Mapper is not yet feasible, allowing a social welfare department to host self-service or agent-assisted Financial Address updates — provided that an online ID authentication mechanism (e.g., MOSIP biometric or OTP) is available. SPAR comprises two functional components — the SPAR Mapper (the ID-Account Mapper itself) and the SPAR Beneficiary Portal (an API-only portal for beneficiaries to view and update their Financial Address). Technically it is implemented as two FastAPI Python microservices sharing two supporting Python packages, all consolidated in a single GitLab repository at `gitlab.com/openg2p/spar/spar`.

## Key claims

- SPAR is an extension of the ID Account Mapper concept, adding a self-service beneficiary portal on top of the core mapping registry.
- The SPAR Mapper holds the authoritative mapping of beneficiary ID → Financial Address; the SPAR Beneficiary Portal exposes the APIs for beneficiaries to search and update their Financial Address.
- The Beneficiary Portal is **API-only** — implementing organisations are expected to build or integrate their own front-end.
- SPAR is positioned as either a national DPI building block (country-level) or a department-level installation enabling cross-departmental reuse.
- Requires an online ID authentication mechanism in-country (e.g., MOSIP biometric or OTP-based auth).
- Two microservices: `openg2p-spar-mapper-partner-api` (G2P-Connect compliant ID-mapper, serves partner systems) and `openg2p-spar-bene-portal-api` (backs the beneficiary portal, uses PostgreSQL).
- Two shared Python packages: `openg2p-spar-models` (SQLAlchemy models, Pydantic schemas, DFSP model types: BANK, BRANCH, WALLET-PROVIDER) and `openg2p-spar-mapper-core` (core mapper logic).
- All SPAR source is consolidated in a single GitLab monorepo (`gitlab.com/openg2p/spar/spar`) with `core/` for Python projects, `docker/` for Dockerfiles, and `deployment/` for Helm chart and scripts.
- SPAR is an inclusion tool — it enables beneficiaries to choose how they receive benefits.

## Terminology introduced

- **SPAR** — Social Payments Account Registry; the OpenG2P module described in this page.
- **Financial Address (FA)** — a structured address for receiving digital payments (bank code + account number, or mobile wallet identifier); specification defined by CDPI.
- **ID Account Mapper** — the underlying registry concept that maps a national/programme ID to a Financial Address; SPAR implements and extends this.
- **DFSP** — Digital Financial Service Provider; modelled in `openg2p-spar-models` as three sub-types: BANK, BRANCH, WALLET-PROVIDER.
- **G2P-Connect** — the interoperability protocol/standard that the SPAR Mapper partner API is compliant with.

## Cross-references

- OpenG2P (the broader platform that offers SPAR as an independent module)
- MOSIP (cited as an example ID authentication provider in MOSIP-adopting countries)
- G2P-Connect (API compliance standard for the mapper partner API)
- CDPI (defines the Financial Address specification)
- PostgreSQL (persistence layer for `openg2p-spar-bene-portal-api`)

## Notes for synthesis

- The SPAR source has migrated to GitLab (`gitlab.com/openg2p/spar/spar`); entity pages or older sources referencing GitHub for SPAR components may be stale and should be updated to reflect this.
- The consolidated monorepo structure (`core/`, `docker/`, `deployment/`) means entity synthesis should treat SPAR as a single-repo system, not multiple separate repos.
- Functional and technical architecture diagrams are embedded as Miro board links in this README; their content is not accessible in plain text — entity synthesis cannot derive architectural details from them.
- The distinction between the mapper partner API (for partner/programme systems, G2P-Connect compliant) and the beneficiary portal API (for end-users) is architecturally significant and should be preserved in the entity page.
