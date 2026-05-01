---
title: "Create a New Individual in Registration Portal"
type: source
slug: source-gitbook-create-a-new-individual-in-registration-portal
sources:
  - gitbook/products/registry/registry/social-registry/features/online-assisted-registration/user-guides/create-a-new-individual-in-registration-portal.md
related: []
tags:
  - registration
  - social-registry
  - user-guide
  - individual
  - online-assisted-registration
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/online-assisted-registration/user-guides/create-a-new-individual-in-registration-portal.md`, part of the Social Registry online-assisted registration section.

## Summary

This source is a step-by-step user guide for creating a new individual record in the Registration Portal (service provider portal). The portal is accessed via a project-specific URL and requires authenticated login with email/phone and password. A new individual record is created through a multi-tab form covering consent, general information, ID status, contact details, geo-location, social status, and enumerator consent. Upon submission, the record appears in the Individual Dashboard list.

## Key claims

- The Registration Portal is accessed at `www.<projectbaseurl>.org/serviceprovider/login`.
- The Individual Dashboard displays a list with columns: Name, Region, Kebele, Last Updated, Enumerator, and Status.
- Creating a new individual requires completing a multi-tab form with the following tabs: Applicant Consent, General Information, ID Section, Contact Details, Geo Location, Social Status, and Consent.
- Mandatory general information fields include: Given Name, Father Name, Grand Father's Name, Gender, and Religion.
- Religion options available in the form are: Catholic, Orthodox, Protestant, Muslim, and Other — indicating this form is deployed for a specific country context (likely Ethiopia).
- Geo Location is captured for two contexts: Birth Place Location and Current Location, both using Region, Zone, Woreda, Kebele, and Postal Code; Current Location additionally includes Hot Spot.
- Contact Details require at minimum a Primary phone number; email and secondary phone are optional.
- The ID Section records whether the individual possesses a national ID (Yes/No).
- The Consent tab records enumerator consent: whether the enumerator affirms the collected data is accurate, along with a Consent Name and date.
- The Enumerator field on the dashboard records the name of the person who collected the individual's data, distinguishing the registrant from the data collector.

## Terminology introduced

- **Registration Portal** — the service-provider-facing web application for creating and managing individual records.
- **Individual Dashboard** — the main screen of the Registration Portal listing all individual records.
- **Enumerator** — the field agent or data collector who gathers and enters individual data into the system.
- **Applicant Consent** — a recorded acknowledgement from the individual being registered.
- **Enumerator Consent** — a recorded declaration by the enumerator affirming the accuracy of collected data.
- **Kebele** — an administrative sub-unit (specific to Ethiopian administrative geography) used in geo-location fields.
- **Woreda** — an administrative district unit (Ethiopian geography) used in geo-location fields.
- **Hot Spot** — a location classification field present in Current Location geo-data; meaning is not further defined in this source.

## Cross-references

- Social Registry (the product this Registration Portal belongs to)
- Online Assisted Registration (the feature area this user guide falls under)
- Service Provider Portal (the portal described in this guide)

## Notes for synthesis

- The administrative geography fields (Kebele, Woreda, Zone, Region, Hot Spot) and the religion options are specific to Ethiopia, indicating this guide documents a country-specific deployment rather than a generic OpenG2P configuration. Entity and concept pages for the Social Registry should note this country-specific customisation capability.
- "Hot Spot" in the Current Location tab is not defined; synthesis passes should flag this as a term needing clarification if other sources do not resolve it.
- The guide does not describe what the "Social Status" tab contains beyond instructing the user to fill mandatory fields — this section is underspecified and warrants a `needs-review` flag if a Social Status concept page is produced from this source alone.
