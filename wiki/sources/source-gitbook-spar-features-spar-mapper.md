---
title: SPAR Mapper (ID Account Mapper)
type: source
slug: source-gitbook-spar-features-spar-mapper
sources:
  - gitbook/spar/features/spar-mapper.md
related:
  - entity-pbms
  - entity-spar
tags:
  - spar
  - mapper
  - g2p-connect
  - financial-address
  - beneficiary-id
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 94bf379750b95999d37980ec20238928fc2ed6256d4ecedf48fb348e38ce2550
source_urls:
  - 'https://docs.openg2p.org/latest/spar/features/spar-mapper'
---
## Origin

GitBook page at `gitbook/spar/features/spar-mapper.md`, part of the SPAR (Social Protection Account Registry) features documentation, also known as the ID Account Mapper.

## Summary

The SPAR Mapper maintains a one-to-one mapping between a Beneficiary ID and a Financial Address (bank account or mobile wallet). Beneficiary IDs may be national foundational IDs, department-issued IDs, locally prevalent identifiers (SSN, tax ID, passport), or tokens issued by an authentication provider. The mapper exposes G2P Connect-compliant APIs for link, unlink, modify, and resolve operations, enabling interoperability across the G2P transfer chain. In a typical disbursement cycle, the PBMS produces a list of beneficiary IDs and amounts; one of four participant systems (PBMS, G2P Cash Bridge, Sponsor Bank, or Clearing Network) resolves financial addresses via the mapper before crediting accounts. Mapper data can be updated either by banks/mobile wallet providers via G2P Connect APIs, or directly by beneficiaries through the SPAR Beneficiary Portal.

## Key claims

- Each Beneficiary ID maps to exactly one Financial Address; duplicate mappings are not allowed.
- Supported Financial Address types are bank account and mobile wallet.
- The mapper implements G2P Connect-compliant APIs: link, unlink, modify, and resolve.
- Four participant systems are identified as potential consumers of the mapper during disbursement: PBMS, G2P Cash Bridge, Sponsor Bank, and Clearing Network.
- The source recommends that PBMS platforms work only with Beneficiary IDs (not financial addresses directly), with the mapper handling resolution.
- Where no national foundational ID exists, departments may allocate a Social Registry ID and use that as the canonical beneficiary identifier.
- Signature verification for partner clients via MOSIP's Partner Manager and Key Manager integration is noted as TBD.
- Two maintainer models are described: banks/mobile providers push updates via G2P Connect APIs, or beneficiaries self-update via the SPAR Beneficiary Portal.

## Terminology introduced

- **SPAR Mapper** — the ID Account Mapper component of SPAR; maps a Beneficiary ID to a Financial Address.
- **Financial Address (FA)** — a bank account or mobile wallet identifier used to credit a beneficiary.
- **Beneficiary ID** — the identifier used by a benefit program to represent an individual; may be a national ID, department ID, locally prevalent ID, or authentication token.
- **Social Registry ID** — a unique ID allocated by a Social Registry System, decoupled from the PBMS, used as the canonical beneficiary identifier when no national foundational ID exists.
- **PBMS** — Program and Beneficiary Management System; the platform government departments use to manage benefit programs, target beneficiaries, and calculate entitlements.
- **G2P Cash Bridge** — an intermediary system in the G2P transfer chain that can enrich disbursement lists with financial address information.
- **Sponsor Bank** — the bank servicing the government department; another potential consumer of the mapper.
- **Clearing Network (Switch)** — the payment network that can also perform mapper lookups to distribute disbursements to destination banks.
- **G2P Connect** — the interoperability protocol whose mapper API specification the SPAR Mapper implements.
- **Token Issuing Platform** — an authentication provider that issues tokens against a Beneficiary ID, usable as a mapper key (relevant to SPAR Self-Service feature).

## Cross-references

- SPAR (Social Protection Account Registry) — parent system of the SPAR Mapper
- SPAR Beneficiary Portal — front-end interface for beneficiaries to self-update financial addresses
- G2P Connect — protocol specification the mapper APIs comply with
- MOSIP Partner Manager and Key Manager — planned integration for client signature verification (TBD)
- Social Registry System — recommended source of canonical beneficiary IDs when no national foundational ID exists
- G2P Cash Bridge — consumer of the mapper in the G2P transfer chain

## Notes for synthesis

- The signature verification integration with MOSIP (Partner Manager / Key Manager) is explicitly marked **TBD** — entity pages should not treat this as implemented.
- The source describes four possible lookup points in the disbursement chain but does not indicate which is preferred or most commonly deployed; this is an open architectural question.
- The "More Clarity on Structure of ID required" note in the source suggests the ID format (e.g., `234AFBC@mosip.openg2p`) was still being refined at time of writing.
- The source references a diagram ("SPAR in the G2P landscape") that is an image asset and not textually reproduced here; synthesis passes relying on topology information should treat the four-consumer model as the primary reference.
