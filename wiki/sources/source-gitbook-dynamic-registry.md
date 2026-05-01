---
title: Dynamic Registry
type: source
slug: source-gitbook-dynamic-registry
sources: [gitbook/products/registry/registry/social-registry/features/dynamic-registry.md]
related: []
tags: [registry, social-registry, dynamic-registry, beneficiary-data, odk, data-collection]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/dynamic-registry.md` in the Social Registry features section.

## Summary

The Dynamic Registry is an OpenG2P capability within the Social Registry module designed to keep beneficiary data current and accurate, addressing the endemic problem of stale government welfare registries that produce inclusion and exclusion errors. It provides five distinct update mechanisms: API-based real-time synchronisation with external systems, login-based direct data entry by authorised administrators, a self-service registration portal for beneficiaries, offline ODK-based field collection for low-connectivity areas, and bulk CSV upload. Each mechanism targets a different operational context, from automated system-to-system sync to in-person agent-assisted registration. The ODK Importer is called out as an OpenG2P-built module that bridges ODK form submissions into the Social Registry.

## Key claims

- Government welfare registries built through surveys are rarely updated, producing significant inclusion and exclusion errors in benefit delivery.
- APIs provide automatic, real-time data synchronisation between the Social Registry and other departments or systems.
- Authorised users can perform login-based direct data entry to manually insert or modify records in the Social Registry module.
- Beneficiaries who have registered can log into the registration portal to update their own details and receive services from service providers.
- ODK (Open Data Kit) supports offline data collection via Android devices and other mobile devices; collected data is uploaded to ODK Central when connectivity is restored.
- The ODK Importer is a module built by OpenG2P specifically to customise field mappings and import ODK form submissions into OpenG2P systems via the Social Registry module.
- CSV file upload is supported for bulk data updates, targeting users who maintain data in spreadsheet format.
- Administrator direct updates are accompanied by a secure audit trail for transparency.

## Terminology introduced

- **Dynamic Registry**: the OpenG2P feature set within the Social Registry module that enables continuous, multi-channel updates to beneficiary data.
- **ODK Importer**: an OpenG2P-built module that maps ODK form fields and imports submitted data into the Social Registry.
- **ODK (Open Data Kit)**: an open-source toolkit for offline mobile data collection used by field agents and enumerators.
- **ODK Central**: the server-side component of the ODK stack to which ODK Collect app submissions are uploaded.
- **Inclusion/exclusion errors**: errors where eligible beneficiaries are omitted from or ineligible individuals are included in welfare programs, typically caused by stale registry data.

## Cross-references

- Social Registry module
- ODK Collection App (referenced under tools/odk-collection-app)
- Online-assisted registration portal
- Social Registry individuals and groups user guides
- UNDP Social Protection Policy Paper on Dynamic Social Registries (external reference)
- World Bank paper on Turkey's Integrated Social Assistance System (external reference)

## Notes for synthesis

- The description of the registration portal mechanism conflates registration with service delivery ("receive services from service providers") — it is unclear whether this portal is a self-service update surface or also a service-access surface; other sources covering the registration portal should be consulted to clarify scope.
- No technical details on API format, authentication, or event model are given here; the source links to a separate developer-zone API section that should be ingested for entity-level detail.
- The source does not specify which of the five mechanisms is most commonly deployed or whether any are optional; the entity synthesis pass should not assume all five are present in every deployment.
