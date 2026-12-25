---
title: Agents Registry — README
type: source
slug: source-gitbook-products-registry-agents-registry-readme
sources:
  - gitbook/products/registry/agents-registry/README.md
related: []
tags:
  - registry
  - agents
  - agriculture
  - extension-agents
  - activity-register
  - verifiable-credentials
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 4e8a08dae53294b73044943c248e160a3de6bf38b3f4d682db6353cfcf5124c7
source_urls:
  - 'https://docs.openg2p.org/products/registry/agents-registry'
---
## Origin

GitBook documentation page at `gitbook/products/registry/agents-registry/README.md`, sourced from the OpenG2P documentation repository. Corresponds to the GitHub repository [github.com/OpenG2P/agents-registry](https://github.com/OpenG2P/agents-registry).

## Summary

The OpenG2P Agents Registry is a reference registry for agents who serve farmers — extension agents, development agents, and animal health workers. It is built as a thin extension of the OpenG2P Registry Platform, combining an entity register (Agent) and an activity register (AgentTraining). The registry tracks each agent's identity, employment, current assignment, service status, specializations, qualifications, and training/certification history. All changes to agent records are managed as change requests approved through AWE. The registry is designed to be generic and country-customisable, with every coded field backed by a Master Data list. It does not share data with external partners, is not linked to farmer records at the data level, and optionally issues verifiable credentials to active agents.

## Key claims

- The Agents Registry is a **reference registry** — it holds the authoritative record of agents, not a transactional or service-delivery record.
- It is built on the OpenG2P Registry Platform, the same base used by the Farmer Registry and Crop Sown Registry.
- Two registers exist: **Agent** (entity register) and **AgentTraining** (activity register). Specializations and qualifications are list sections on the Agent record, not separate registers, though they have their own tables (`AgentSpecialization`, `AgentQualification`) defined as `TABLE`-purpose children of Agent.
- Agent ID is generated from pool `agent` on approval of registration — eight digits, no prefix by default (e.g. `48207193`); configurable per country.
- National ID is a plain field, not verified against a national ID system by default, but deduplication flags likely duplicates on national ID, name, and date of birth.
- **Current assignment is held directly on the agent record** (not as a posting history list); each transfer replaces it, and the platform's version history preserves prior values.
- Every change to an agent — registration, transfer, promotion, leave, retirement — is a **change request** approved through AWE. The version history is the audit trail.
- AgentTraining activities are **append-only**; corrections are a supersede or void with reason. Verification is off by default.
- Trainings can be recorded via the staff portal (single or batch) or via the signed partner API (`/partner/activity/append_activities`, `/partner/activity/correct_activities`). Partner messages are idempotent.
- The registry exposes **no partner search output** and has no data scopes; consent enforcement is off. The partner API accepts data in only.
- Verifiable credentials (agent ID card with signed QR) are supported but **off by default**; only active, in-service agents qualify; credentials are issued through the Agent Portal (a separate Keycloak realm).
- The relationship between agents and farmers is **not stored** in the registry; it is derived at query time from the agent's assigned area and the farmer's location in the Farmer Registry.
- The `agents-registry` repo packages five backend images and two UI images, each a `FROM` of the corresponding platform image plus the extension. The chart is a values overlay over the platform's `openg2p-registry` chart.
- Register definitions, sections, tabs, intake form, search configuration, approval bindings, activity types, and indicators are all declared in a single script ([`agents_definitions.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/agents_definitions.py)), from which seed SQL is generated. CI verifies the two match.
- Three reporting views are defined (`agents_rpt_agent`, `agents_rpt_agents_by_area`, `agents_rpt_training`), designed to work for any country's geography hierarchy.
- Dashboards and "areas with no active agent" reports are explicitly noted as **not yet built**.

## Terminology introduced

- **Agents Registry** — reference registry for field agents (extension agents, development agents, animal health workers) in an agricultural ministry context.
- **Agent ID** — generated identifier for each agent, eight digits, no prefix, from pool `agent`.
- **Activity register** — a register that records append-only activities against an entity subject (here: trainings and certifications against an agent).
- **Entity register** — a register holding one record per real-world entity (here: one record per agent).
- **TABLE purpose** — a platform concept for child tables (like Specializations, Qualifications) that are list sections of a parent record rather than independent registers.
- **AgentTraining** — the activity register for trainings completed and certifications awarded.
- **AgentSpecialization** — child table storing specialization rows for an agent.
- **AgentQualification** — child table storing qualification rows for an agent.
- **Agent Portal** — a separate Keycloak realm and UI for agents (not staff), used for VC issuance.
- **OpenG2PAgentCredential** — the credential definition used for agent verifiable credentials.
- **Supersede / void** — the two allowed correction modes for activity register records.
- **Load Sample Data** — a flag/step that loads sample approval policies (not production-ready); countries replace these with their own AWE configuration.

## Cross-references

- OpenG2P Registry Platform (base platform this registry extends)
- Farmer Registry (sibling registry on the same platform; agent-farmer link is derived, not stored)
- Crop Sown Registry (sibling registry; references agent ID as an external identifier by format check only)
- AWE (Approval Workflow Engine) — used for all change request approvals
- eSignet — referenced as an example national ID authentication service for VC issuance and optional registrant authentication
- Exchange (Open Agri Stack) — explicitly excluded: agents are not searchable through the Exchange
- VC Issuance platform service — used for agent credential issuance
- Superset / Insights — reporting tools for the defined views
- Master Data — backing store for all coded/list fields
- Keycloak — identity platform; the Agent Portal uses a separate `agent` realm from the staff realm

## Notes for synthesis

- The document describes Specializations and Qualifications as "list sections" (child rows on the agent record), but they appear in the register list with names `AgentSpecialization` and `AgentQualification` and have their own tables. The source explicitly clarifies they are **not registers** but are defined as `TABLE`-purpose children. An entity page should be careful not to list them as independent registers.
- The statement "the partner API is deployed only to take data in" but "partner signatures are still checked" clarifies that the inbound-only restriction is a data policy, not an authentication bypass. Worth noting in an entity page.
- The reporting section notes that dashboards and "areas with no active agent" are not yet built — a gap that should be flagged if an entity page covers reporting completeness.
- The VC issuance feature is off by default and requires specific deployment steps; entity synthesis should not describe it as a standard feature without that qualifier.
- The source says the platform's version history "keeps every earlier [assignment] with its dates" — this implies the version history stores field-level diffs or snapshots, not just metadata; worth clarifying in an entity or concept page about version history.
- No API surface (endpoint paths, OpenAPI spec location) is documented in this README. The source mentions [`scripts/agents_definitions.py`](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/agents_definitions.py) as the canonical definition source for register/form/approval configuration.

## Links in the source

- [scripts/build_seed_sql.py](https://github.com/OpenG2P/agents-registry/blob/develop/scripts/build_seed_sql.py)
