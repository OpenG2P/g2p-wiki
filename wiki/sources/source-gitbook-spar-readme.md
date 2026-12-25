---
title: SPAR README
type: source
slug: source-gitbook-spar-readme
sources:
  - gitbook/spar/README.md
related: []
tags:
  - spar
  - id-account-mapper
  - financial-address
  - social-payments
  - dpi
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 44ca68eaf7686d23b98fd3bde47a041e463540d8fc6229a7d55d9411e433c15e
source_urls:
  - https://docs.openg2p.org/products/spar
---
## Origin

GitBook documentation page at `gitbook/spar/README.md`, the top-level README for the Social Payments Account Registry (SPAR) module.

## Summary

SPAR (Social Payments Account Registry) is an OpenG2P module that extends the ID Account Mapper concept to maintain mappings between beneficiary IDs and Financial Addresses (bank accounts, mobile wallets, etc.) for cash transfer programmes. It adds a self-service beneficiary portal on top of standard ID Account Mapper functionality, enabling beneficiaries — or agents acting on their behalf — to update their own financial address without requiring FSP-driven updates. The system assumes an online ID authentication mechanism (e.g., MOSIP biometric or OTP-based auth) is available. SPAR can be deployed centrally as national Digital Public Infrastructure or by a single social welfare department serving multiple programmes. The subsystem comprises two microservices (`openg2p-spar-mapper-partner-api` and `openg2p-spar-bene-portal-api`) backed by two shared Python libraries (`openg2p-spar-models` and `openg2p-spar-mapper-core`), all consolidated in the `spar` GitHub repository.

## Key claims

- SPAR is an extension of the ID Account Mapper; the Mapper component is the canonical store of beneficiary-ID-to-Financial-Address mappings.
- The Beneficiary Portal is **API-only** — implementing organisations supply their own front-end.
- The Beneficiary Portal exposes search APIs for banks, branches, and mobile wallet providers so beneficiaries can construct a complete Financial Address.
- Partner/government systems consume G2P-Connect-compliant APIs from the Mapper service to update and retrieve financial address data.
- SPAR fills a gap where not all FSPs in a country have integrated with a national ID Account Mapper; a department can deploy SPAR to bridge this.
- SPAR is described as a financial **inclusion** tool because it gives end users choice over how they receive benefits.
- All SPAR source code lives in a single consolidated repository (`github.com/OpenG2P/spar`), with `core/` for Python projects, `docker/` for Dockerfiles, and `deployment/` for Helm charts and scripts.
- The shared `openg2p-spar-models` package defines three simplified DFSP model types: BANK, BRANCH, and WALLET-PROVIDER.

## Terminology introduced

- **SPAR** — Social Payments Account Registry; the OpenG2P module described in this document.
- **Financial Address (FA)** — a structured identifier for a payment destination (bank code + account details, mobile wallet number, etc.), as defined by the CDPI technical notes.
- **ID Account Mapper** — the underlying concept SPAR implements: a registry mapping national/beneficiary IDs to financial accounts.
- **DFSP** — Digital Financial Service Provider; modelled in `openg2p-spar-models` as BANK, BRANCH, or WALLET-PROVIDER.
- **G2P-Connect** — the API standard the SPAR Mapper service conforms to for financial address operations.
- **Beneficiary Portal** — the SPAR component (API layer) through which beneficiaries self-manage their financial address.

## Cross-references

- MOSIP — cited as the example identity authentication provider (biometric and OTP) used by SPAR in MOSIP-adopting countries.
- G2P-Connect — the interoperability standard governing the Mapper partner API.
- OpenG2P Social Benefit Delivery System — the broader platform context in which SPAR operates.
- CDPI (Centre for Digital Public Infrastructure) — defines the Financial Address technical specification that SPAR adopts.

## Notes for synthesis

- Functional and technical architecture diagrams are embedded as Miro board links; no textual breakdown of the architecture is provided in the source — synthesis of the architecture must come from other sources (component READMEs, OpenAPI specs, Helm charts).
- The source does not describe the G2P-Connect API surface in detail; the partner API section merely states the standard is followed.
- No versioning or release information is present in this README; version details must come from other sources (e.g., CHANGELOG or `versions` page).
- The statement that SPAR "may be housed centrally… as a building block of DPI" versus departmentally is presented as two valid deployment topologies without guidance on when to choose each — worth flagging as an open design question for the entity page.

## Links in the source

- [spar](https://github.com/OpenG2P/spar)
