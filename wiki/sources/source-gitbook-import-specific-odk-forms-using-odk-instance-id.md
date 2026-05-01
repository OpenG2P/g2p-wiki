---
title: Import Specific ODK Forms using ODK Instance ID
type: source
slug: source-gitbook-import-specific-odk-forms-using-odk-instance-id
sources: [gitbook/products/registry/registry/social-registry/features/offline-assisted-registration/odk-importer/user-guide/import-specific-odk-forms-using-odk-instance-id.md]
related: []
tags: [odk, social-registry, import, offline-registration, odk-importer]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/offline-assisted-registration/odk-importer/user-guide/import-specific-odk-forms-using-odk-instance-id.md`, part of the Social Registry ODK Importer documentation.

## Summary

This source is a user guide for importing individual ODK form submissions into the Social Registry (SR) module using a unique Instance ID. The feature must be enabled in ODK Import Settings within the SR module's General Settings. Once enabled, an InstanceID field appears in the ODK Import screen, allowing operators to fetch and import a specific submission rather than bulk-importing all forms. The guide also explains how to locate an Instance ID from ODK Central's Submissions tab. A warning is included that importing the same Instance ID more than once may result in duplicate registrant records.

## Key claims

- Importing specific ODK forms by Instance ID requires enabling the **Enable ODK Import InstanceID** option under Settings > General Settings > ODK Import Settings in the SR module.
- After enabling, an **InstanceID** field appears at the bottom of the ODK Import screen.
- The operator enters the Instance ID and then clicks **Fetch Record** to import the specific applicant/registrant's form.
- Instance IDs are found in ODK Central under a project form's Submissions tab.
- Administrator role is required to access ODK Central in the SR module.
- Using the same Instance ID more than once can cause duplicate registrant records to be imported into the SR module.

## Terminology introduced

- **Instance ID** — a unique identifier assigned to each ODK form submission in ODK Central, used to target a specific submission for import into the SR module.
- **ODK Import InstanceID** — the SR module setting that enables the Instance ID field in the ODK Import workflow.
- **Fetch Record** — the action button in the SR module ODK Import screen that triggers retrieval and import of the submission matching the entered Instance ID.

## Cross-references

- Social Registry (SR) module
- ODK Central (external ODK form hosting platform)
- ODK Importer feature within the Social Registry
- Individual/group registries within the SR module
- ODK Import Settings (General Settings subsection of the SR module)

## Notes for synthesis

- The guide references a companion procedure document (`configure-and-import-odk-form.md`) for filling in remaining import fields; that document should be ingested to complete the picture of the full ODK import workflow.
- The duplicate-import risk on repeated Instance ID use is called out as a danger-level warning, suggesting this is a known production issue with no current deduplication guard in the SR module.
