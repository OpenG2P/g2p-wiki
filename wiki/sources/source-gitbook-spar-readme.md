---
title: SPAR — Social Payments Account Registry (README)
type: source
slug: source-gitbook-spar-readme
sources:
  - gitbook/spar/README.md
related:
  - entity-openg2p-deployment
  - entity-spar
tags:
  - spar
  - id-account-mapper
  - financial-address
  - cash-transfer
  - g2p-connect
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 5d4e8967aa58a47716e1d0f04911f242473d3430dd09e764fb4651cf89d631ae
source_urls:
  - 'https://docs.openg2p.org/latest/spar'
---
## Origin

GitBook page at `gitbook/spar/README.md` — the top-level README for the SPAR (Social Payments Account Registry) module in the OpenG2P documentation.

## Summary

SPAR is an OpenG2P module that extends the concept of an ID Account Mapper to maintain a mapping between a beneficiary's ID and their Financial Address (FA) — bank account details, mobile wallet number, etc. — for use in cash transfer programmes. It adds a self-service beneficiary portal on top of the core mapper, allowing end users or agents to register and update their preferred payment account without requiring every Financial Service Provider (FSP) to integrate with a national ID Account Mapper. The system assumes an online ID authentication mechanism (e.g. MOSIP biometric or OTP APIs) is available. SPAR can be deployed as a national DPI building block or housed by a single social welfare department. The subsystem is split into two microservices backed by two shared Python packages, all consolidated in the `openg2p-spar` monorepo.

## Key claims

- SPAR is an **extension of the ID Account Mapper** concept, adding a self-service portal layer on top.
- The two functional components are **SPAR Mapper** (ID-Account Mapper) and **SPAR Beneficiary Portal**.
- SPAR Mapper microservice (`openg2p-spar-mapper-partner-api`) exposes **G2P-Connect compliant APIs** for partners to update and retrieve financial address information.
- SPAR Beneficiary Portal microservice (`openg2p-spar-bene-portal-api`) is **API-only** — implementing organisations build their own front-end on top.
- The Beneficiary Portal provides search APIs for banks, bank branches, and mobile wallet providers so beneficiaries can supply a complete financial address.
- Both microservices are FastAPI-based Python services using PostgreSQL for persistence.
- Two shared libraries support both services: `openg2p-spar-models` (SQLAlchemy models and Pydantic schemas including BANK, BRANCH, WALLET-PROVIDER) and `openg2p-spar-mapper-core` (core mapper logic).
- All SPAR source lives in a single consolidated repository `openg2p-spar`, with `core/` for Python projects, `docker/` for Dockerfiles, and `deployment/` for the Helm chart.
- SPAR is framed as a **financial inclusion** tool, giving beneficiaries control over how they receive benefits.
- SPAR can be deployed centrally as a national DPI building block or by an individual social welfare department for inter-departmental use.

## Terminology introduced

- **SPAR** — Social Payments Account Registry; the OpenG2P module.
- **Financial Address (FA)** — the structured representation of a beneficiary's payment destination (bank code, account details, mobile wallet number, etc.); references the CDPI definition.
- **ID Account Mapper** — the underlying concept SPAR implements: a registry mapping beneficiary IDs to financial accounts.
- **SPAR Mapper** — the functional component (and microservice) that holds the ID-to-FA mapping.
- **SPAR Beneficiary Portal** — the functional component (and microservice) providing self-service account management APIs.
- **DFSP models** — simplified Digital Financial Service Provider models used in the shared library: BANK, BRANCH, WALLET-PROVIDER.
- **G2P-Connect** — the API standard the SPAR Mapper partner API conforms to.

## Cross-references

- OpenG2P platform (parent ecosystem)
- MOSIP (cited as example identity authentication provider for biometric and OTP-based auth)
- G2P-Connect (API standard)
- CDPI (defines the Financial Address concept)
- `openg2p-spar` GitHub repository

## Notes for synthesis

- The source references two Miro board embeds (functional and technical architecture diagrams) that are not reproduced as text; their content is unavailable from the raw markdown alone.
- The Beneficiary Portal is explicitly described as API-only, but the source does not name or link to any existing front-end implementation — this gap is worth flagging for entity synthesis.
- The source conflates "SPAR Mapper" as both a functional component name and the microservice name (`openg2p-spar-mapper-partner-api`); entity synthesis should disambiguate these clearly.
- No version numbers or API schema pointers are given; the entity page should locate the OpenAPI specs inside `openg2p-spar` for the Public surface section.
