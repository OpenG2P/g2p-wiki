---
title: 'G2P Bridge: Agency Allocator — Design & Implementation'
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-agency-alloctor
sources:
  - gitbook/products/g2p-bridge/tech-guides/agency-alloctor.md
related: []
tags:
  - g2p-bridge
  - agency-allocator
  - connector
  - disbursement
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 16f5f7de0816ae5956e354a968913afa9588338319bd19325e72bc32ccf1094b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/agency-alloctor
---
## Origin

GitBook tech guide at `gitbook/products/g2p-bridge/tech-guides/agency-alloctor.md`, documenting the design and implementation of the `openg2p-g2p-bridge-agency-allocator` module.

## Summary

The agency allocator is a pluggable G2P Bridge component responsible for assigning a disbursing agency to each geographic zone in a payment batch. The reference implementation (`AgencyAllocatorRefImpl`) resolves eligible agencies by intersecting two sets — agencies authorized for a given program/benefit-code combination and agencies mapped to the target administrative zone — then selects one at random. The module follows the Bridge connector pattern: a defined interface, a factory that returns the active implementation, and a reference implementation that can be replaced by a custom connector. It is invoked from Celery workers in the main Bridge and raises a hard exception for any geographic zone where no eligible agency is found, failing the entire batch.

## Key claims

- Module name is `openg2p-g2p-bridge-agency-allocator`; primary implementation class is `AgencyAllocatorRefImpl`.
- The interface method `allocate_agency` takes a list of geographic zones plus `benefit_code` and `program` dicts, and returns one allocation record per zone containing agency identity and contact details.
- Eligibility is determined by a two-set intersection: agencies authorized for the program+benefit-code (`G2PAgencyProgramBenefitCode`) AND agencies with geographic coverage for the zone (`G2PAdministrativeAreaSmallAgencyRel`).
- Agency selection among eligible candidates is random (`random.choice()`); no load balancing or priority logic exists in the reference implementation.
- If any geographic zone in the batch has no eligible agency, the entire batch fails with a generic `Exception`; there are no granular error codes.
- Additional attributes per allocation are sourced from `G2PAgencyProgramBenefitCode.additional_info` (JSON), not from the agency master table.
- The factory class `AgencyAllocatorFactory` returns the active implementation; custom connectors are substituted at the factory level.
- Database access uses a `db_engine_pbms` SQLAlchemy engine pointing at the PBMS database; the reference implementation does not handle `None` values in program or benefit-code parameters.
- The module is invoked by Celery workers in the main Bridge via the factory pattern.

## Terminology introduced

- **AgencyAllocator** — the abstract interface (BaseService subclass) that all agency-allocator implementations must satisfy.
- **AgencyAllocatorRefImpl** — the bundled reference implementation of the AgencyAllocator interface.
- **AgencyAllocatorFactory** — factory class that resolves and returns the active AgencyAllocator implementation.
- **G2PAgency** — agency master data table (id, mnemonic, name, admin contact fields).
- **G2PAgencyProgramBenefitCode** — authorization matrix table linking agencies to programs and benefit codes; carries `additional_info` JSON.
- **G2PAdministrativeAreaSmallAgencyRel** — geographic coverage table mapping administrative small zones to agencies.
- **db_engine_pbms** — SQLAlchemy engine key used to connect to the PBMS database from within the allocator.
- **small_geo_list** — input parameter: list of small administrative zone records to be allocated an agency.

## Cross-references

- G2P Bridge (main bridge service, hosts the Celery workers that call the allocator)
- PBMS (Program and Benefit Management System — source of the agency master, authorization matrix, and geographic mapping tables)
- Connector extensibility pattern documented in "How to write your own connector" (`design-specifications/connectors-and-extensibility.md`)

## Notes for synthesis

- The "fail entire batch if any zone is unallocated" behaviour is a significant operational risk worth surfacing in the entity page — a single missing agency mapping blocks all disbursements in a batch.
- Random agency selection with no load balancing may produce uneven disbursement distribution in production; the source explicitly notes this as a gap in the reference implementation.
- The source spells the module name "agency-alloctor" (missing an 'a') in the GitBook path; this appears to be a typo in the source material rather than an intentional name.
- No versioning or changelog information is present; confidence on stability is medium.
