---
title: Agency Allocator — G2P Bridge Tech Guide
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-agency-alloctor
sources:
  - gitbook/products/g2p-bridge/tech-guides/agency-alloctor.md
related:
  - entity-g2p-bridge
  - entity-pbms
tags:
  - g2p-bridge
  - agency-allocation
  - disbursement
  - geographic-routing
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: b5fdc9af9b0e08d06cd14423ece7df7ecd3e1d85ead26dd486fe54f6f536543f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/agency-alloctor
---
## Origin

GitBook tech guide at `gitbook/products/g2p-bridge/tech-guides/agency-alloctor.md`, covering the design and implementation of the `openg2p-g2p-bridge-agency-allocator` module.

## Summary

The Agency Allocator is a pluggable module within G2P Bridge responsible for assigning a disbursing agency to each geographic zone in a benefit batch. The reference implementation (`AgencyAllocatorRefImpl`) resolves eligible agencies via a two-set intersection: agencies authorised for a given program+benefit-code (from an authorization matrix table) intersected with agencies that serve a given small administrative zone (from a geographic coverage table). From the eligible set it randomly selects one agency and returns full agency contact and attribute details. If no eligible agency exists for any zone in the batch, the entire batch allocation raises an exception. The module is exposed through a factory pattern so the reference implementation can be swapped without changing call sites.

## Key claims

- The allocator interface (`AgencyAllocator.allocate_agency`) takes a list of small geographic zones plus a benefit code dict and a program dict, and returns one enriched allocation record per zone.
- Eligibility is computed as the intersection of (1) agencies authorised for the program+benefit_code pair and (2) agencies geographically mapped to the small administrative zone.
- Agency selection from the eligible set is uniformly random (`random.choice()`); there is no load-balancing or priority logic in the reference implementation.
- If no eligible agency is found for any single zone in the batch, the implementation raises a generic `Exception` and aborts the entire batch — there is no partial success path.
- Additional agency attributes (per program/benefit-code) are sourced from the `G2PAgencyProgramBenefitCode.additional_info` JSON column, not from the agency master record.
- The module connects to the PBMS database via a named SQLAlchemy engine (`db_engine_pbms`).
- Integration is via Celery worker tasks in the main bridge, which call `AgencyAllocatorFactory.get_agency_allocator()` to obtain the implementation.
- The factory pattern is the extension point: custom implementations replace `AgencyAllocatorRefImpl` in the factory without changing any call site.
- Three database tables are required: `G2PAgency` (agency master), `G2PAgencyProgramBenefitCode` (authorization matrix), `G2PAdministrativeAreaSmallAgencyRel` (geo-to-agency mapping).
- None values in the `program` or `benefit_code` parameters are not handled; the implementation assumes valid non-null inputs.

## Terminology introduced

- **Agency Allocator** — the component responsible for matching a disbursing agency to a geographic zone within a G2P Bridge disbursement batch.
- **`G2PAgencyProgramBenefitCode`** — authorization matrix table recording which agencies are permitted to disburse which program+benefit-code combinations.
- **`G2PAdministrativeAreaSmallAgencyRel`** — mapping table recording which agencies have geographic coverage for a given small administrative zone.
- **`small_geo_list`** — the input list of small administrative zones (each identified by `batch_control_geo_id`, `administrative_zone_id_small`, `administrative_zone_mnemonic_small`) for which agencies must be allocated.
- **`db_engine_pbms`** — the named SQLAlchemy database engine key used to connect to the PBMS database.
- **`AgencyAllocatorRefImpl`** — the shipped reference implementation of the `AgencyAllocator` interface.
- **`AgencyAllocatorFactory`** — factory class providing the active `AgencyAllocator` implementation to callers.

## Cross-references

- G2P Bridge (main bridge module whose Celery workers call this allocator)
- PBMS (Program Beneficiary Management System — the database source for agency master data and authorization matrices)
- Celery (task queue used for asynchronous batch processing in G2P Bridge)
- OpenG2P administrative zone model (small administrative zones are a named concept in the OpenG2P geographic hierarchy)

## Notes for synthesis

- The all-or-nothing exception behaviour (any missing geo aborts the whole batch) is a significant operational characteristic that entity and flow pages for G2P Bridge should document explicitly.
- The random agency selection with no load-balancing is a deliberate simplification; the factory pattern implies this is meant to be overridden in production deployments with custom logic — worth flagging as an expected customisation point.
- The source does not describe how `G2PAgencyProgramBenefitCode.additional_info` is structured or consumed downstream; this is a gap for the entity synthesis pass.
- No mention of idempotency or retry semantics if the Celery task fails after partial allocation — worth surfacing as an open question for the G2P Bridge entity page.
