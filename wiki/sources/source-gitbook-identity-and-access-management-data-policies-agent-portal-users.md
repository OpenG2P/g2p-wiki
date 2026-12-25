---
title: Agent Portal Users — IAM Data Policies
type: source
slug: source-gitbook-identity-and-access-management-data-policies-agent-portal-users
sources:
  - gitbook/identity-and-access-management/data-policies/agent-portal-users.md
related: []
tags:
  - iam
  - data-policy
  - agent-portal
  - agencies
  - agents
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: low
source_hash: 3e8af5ae071d9d541cb7661e0a2422648c487355279ee479a9ecc3b7f933b19a
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management/data-policies/agent-portal-users
---
## Origin

GitBook page at `gitbook/identity-and-access-management/data-policies/agent-portal-users.md` in the OpenG2P documentation repo.

## Summary

This page documents IAM data policies as they apply to agent portal users — specifically covering policies governing Agencies and Agents, and the enforcement of those policies on Agents. The entire substantive content is presented in two diagrams; no accompanying prose is provided. Because the source is image-only, the specific rules and enforcement mechanics cannot be recovered from the text layer alone.

## Key claims

- OpenG2P IAM defines data policies on two distinct principals: Agencies and Agents.
- A separate enforcement layer applies data policy rules specifically to Agents operating through the agent portal.

## Terminology introduced

- **Agency** — an organisational entity subject to IAM data policies in the agent portal context.
- **Agent** — an individual user operating via the agent portal, subject to IAM data policy enforcement.
- **Data Policy** — an IAM construct that governs what data Agencies and Agents can access or act upon.

## Cross-references

- Identity and Access Management (IAM) module
- Agent Portal

## Notes for synthesis

Source is substantively image-only; both figures are PNG diagrams embedded via GitBook. The captions name the diagrams "IAM - Data policies on Agencies and Agents" and "IAM - Data policies - enforcement on Agents" but no prose elaborates on the rules, conditions, or enforcement mechanism. Any entity or concept page synthesised from this source should treat these claims as low-confidence placeholders until a richer source (e.g., a design doc or code-level spec) is ingested. The diagrams themselves (`Data-Policy-Agent-001.png`, `Data-Policy-Agent-002.png`) are the primary knowledge artefacts and are not accessible to text-only synthesis.
