---
title: "Fayda ID Integration"
type: source
slug: source-gitbook-fayda-id-integration
sources: [gitbook/products/registry/registry/social-registry/features/id-integration/fayda-id-integration.md]
related: []
tags: [social-registry, identity, fayda, ethiopia, id-integration]
created: 2026-05-01
updated: 2026-05-01
confidence: low
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/social-registry/features/id-integration/fayda-id-integration.md`, describing Fayda ID integration in the OpenG2P Social Registry.

## Summary

This page describes the FaydaIDConnector component that integrates Fayda ID — Ethiopia's 12-digit national identification number issued by NIDP — with the OpenG2P Social Registry. The connector automates retrieval and synchronisation of Fayda IDs against Registration IDs (RIDs) stored in the Social Registry. It operates as a periodic background task that authenticates with the OpenG2P API, calls the Fayda Number API, and writes the retrieved Fayda ID and associated data back into registrant records. The page is marked "WORK IN PROGRESS" and references a Jira ticket (OE-133) for the underlying user story.

## Key claims

- Registrant data in the Social Registry requires enrichment with Fayda ID alongside the Registration ID (RID).
- The FaydaIDConnector is a backend component responsible for retrieving and updating Fayda IDs in registrant records.
- The connector runs as a periodic task: it first authenticates with the OpenG2P API to obtain a list of RIDs, then calls the Fayda Number API using those RIDs, and finally updates the OpenG2P system with the returned Fayda IDs and additional information.
- The connector includes error handling, logging, and continuous-operation design to ensure reliable data updates.
- Fayda ID is a 12-digit unique number issued by Ethiopia's National ID Program (NIDP) to qualifying residents.

## Terminology introduced

- **Fayda ID** — 12-digit unique identification number issued by NIDP (National ID Program) of Ethiopia to qualifying residents.
- **FaydaIDConnector** — backend component in the Social Registry that automates retrieval and synchronisation of Fayda IDs with Registration IDs.
- **RID (Registration ID)** — identifier already stored in the Social Registry, used as the lookup key when querying the Fayda Number API.
- **NIDP** — National ID Program of Ethiopia, the issuing authority for Fayda IDs.
- **Fayda Number API** — external API endpoint used to retrieve Fayda IDs given a set of Registration IDs.

## Cross-references

- Social Registry (OpenG2P module where registrant data is stored and updated)
- OpenG2P API (used for authentication and writing updated records)
- Fayda Number API / Fayda API (external identity system, Ethiopia)
- NIDP — National ID Program of Ethiopia

## Notes for synthesis

- The page is explicitly marked "WORK IN PROGRESS", so claims may be incomplete or subject to change; confidence is set to low.
- No API endpoint paths, request/response schemas, or configuration details are provided — entity pages for the Social Registry or a dedicated Fayda ID entity page will need to source those from code or a more complete document.
- The Jira ticket OE-133 is referenced but its contents are not included; additional detail may exist there.
- It is unclear whether FaydaIDConnector is a standalone service, an Odoo module, or an internal library component — synthesis should verify from repository structure.
