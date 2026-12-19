---
title: Agents Registry — README
type: source
slug: source-gitbook-products-registry-agents-registry-readme
sources:
  - gitbook/products/registry/agents-registry/README.md
related: []
tags:
  - agents-registry
  - registry
  - extension-agents
  - agriculture
  - verifiable-credentials
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 02b219d99268e35fa12281caa4b43b2093ff229b1be19df8cadff7024c9fef91
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/agents-registry'
---
## Origin

GitBook page at `gitbook/products/registry/agents-registry/README.md`, sourced from the OpenG2P documentation for the Agents Registry product (GitHub: `OpenG2P/agents-registry`).

## Summary

The OpenG2P Agents Registry is a reference registry that tracks the agents who serve farmers — extension agents, development agents, and animal health workers — including their employment, current assignment, qualifications, and training history. It is built as a thin extension of the OpenG2P Registry Platform and ships two registers: an entity register (Agent) and an activity register (AgentTraining). Every change to an agent record is a change request approved through AWE, creating an audit trail of all postings, promotions, and status changes. Trainings can be recorded manually via the staff portal or pushed through the partner API by an external learning platform. The registry does not share data with external partners and has consent enforcement switched off; the partner API is deployed only for data ingestion, not data sharing.

## Key claims

- The Agents Registry keeps an **Agent** entity register (identity, employment, current assignment, service status, specializations, qualifications) and an **AgentTraining** activity register (trainings completed and certifications awarded).
- Specializations and qualifications are **not separate registers**; they are list sections of the agent record, stored in child tables (`AgentSpecialization`, `AgentQualification`) with platform purpose `TABLE`.
- The current assignment is held as a single value on the record — not a list of postings; each transfer overwrites it, and version history preserves the full posting sequence.
- Agent IDs are eight digits with no prefix, generated from pool `agent` on approval of the registration change request; length and prefix are customisable.
- National IDs are **not verified** against an external system by default; the platform deduplication flags likely duplicates on national ID, name, and date of birth.
- Every change to an agent (onboarding, transfer, promotion, leave, retirement) is a change request approved in AWE — there is no direct-edit path.
- Trainings arrive through two channels: staff portal batch entry and signed partner API calls (`/partner/activity/append_activities`, `/partner/activity/correct_activities`).
- The registry can issue a verifiable credential (ID card with signed QR) to active agents; the feature is **off by default** and requires eSignet authentication.
- The registry has **no partner search output**, no data scopes, and consent enforcement is off — no agent data flows to banks, insurers, or OAN services.
- The relationship between agents and the farmers they serve is **not stored** in the registry; it is derived at query time by joining the agent's assigned area with the farmer's location in the Farmer Registry.
- The `agents-registry` repository packages five backend images and two UI images, each built `FROM` the matching platform image plus the `agents-extension` package.
- Reporting is provided through three SQL views (`agents_rpt_agent`, `agents_rpt_agents_by_area`, `agents_rpt_training`) designed for Superset or Insights, with geography levels read positionally so they work for any country hierarchy.

## Terminology introduced

- **Agents Registry** — the OpenG2P reference registry for agents who serve farmers; not to be confused with the Registry Platform it is built on.
- **AgentTraining** — the activity register for trainings and certifications, used as the register name in definitions and API payloads.
- **Agent ID** — the generated eight-digit identifier assigned to each agent on approval of their registration.
- **Service status** — the agent's current operational state (active, on leave, suspended, retired, separated, deceased), held as a field on the record rather than derived from activity history.
- **Current assignment** — the agent's active area posting and service point, stored as a single value that is replaced on transfer.
- **agent intake form** — the structured form through which new agents are registered; maps to the same sections as the agent record (four tabs).
- **Load Sample Data** — a flag/step that installs shipped sample AWE policies and demo approvers; not suitable for production use.
- **`OpenG2PAgentCredential`** — the credential definition name for agent verifiable credentials.
- **agent realm** — the Keycloak realm (`agent`) that governs access to the Agent Portal (VC issuance), distinct from the staff realm.

## Cross-references

- OpenG2P Registry Platform (the base platform this registry extends)
- Farmer Registry (sibling registry on the same platform; agents' assigned areas join to farmer locations)
- Crop Sown Registry (sibling registry; its activities carry an agent ID as an external identifier)
- AWE (Approval Workflow Engine — all agent changes are approved here)
- eSignet (optional national ID authentication for agent portal / VC issuance)
- VC Issuance / Agent Portal (verifiable credential issuance for agents)
- OpenAgri Stack Exchange (explicitly excluded — no agent data flows through it)
- Master Data (all coded fields in the registry are Master Data lists)
- Superset / Insights (reporting consumers of the three registry views)
- Activity register (platform concept realised by AgentTraining)
- Version history (platform feature that preserves the posting audit trail)
- Deduplication (platform feature applied on national ID, name, date of birth)

## Notes for synthesis

- The source is explicit that the partner API is **ingest-only** and consent enforcement is off, which is a meaningful architectural decision — the entity synthesis pass should capture this as a distinguishing trait relative to other registries that do share data.
- The description of specializations and qualifications as "list sections, not registers" is a nuanced platform concept (purpose `TABLE`) worth capturing in an entity or concept page to avoid confusion with the two named registers.
- The shipped AWE policies are described as **sample data** only, not production defaults — this is easy to miss and worth flagging in any deployment-oriented page.
- The source mentions "Not built yet: dashboards, and areas with no active agent" — this is a known gap at time of writing and may be resolved in later versions; synthesis should not treat this as permanent.
- The VC issuance path uses a separate Keycloak realm (`agent`) from the staff portal, which has multi-realm deployment implications not elaborated here.
