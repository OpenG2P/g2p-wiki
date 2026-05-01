---
title: "Create a New Household (Registration Portal User Guide)"
type: source
slug: source-gitbook-create-a-new-household
sources:
  - gitbook/products/registry/registry/social-registry/features/online-assisted-registration/user-guides/create-a-new-household.md
related: []
tags:
  - registration
  - household
  - user-guide
  - online-assisted-registration
  - social-registry
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/online-assisted-registration/user-guides/create-a-new-household.md`, part of the Social Registry Online Assisted Registration section.

## Summary

This source is a step-by-step user guide for creating a new household record in the OpenG2P Registration Portal. It describes the login flow, the Household Dashboard layout, and the multi-tab form used to capture household data. The form is divided into five tabs: Household Head Details, Administrative Location Details, Member Details, Household Data, and Enumerator Details. Each tab collects a distinct category of information, with mandatory fields clearly marked. The guide also covers adding individual members to a household, each with their own demographic fields and relationship-to-head classification.

## Key claims

- The Registration Portal is accessed via `www.<projectbaseurl>.org/serviceprovider/login`.
- Authentication requires an email ID or phone number plus a password; a password reset option is available on the login screen.
- The Household Dashboard displays a list of households with columns: Household Name, Region, Kebele, Members, Last Updated, Enumerator, Status, and Action.
- Household status is indicated by colour: green for active, grey for inactive.
- Creating a new household requires completing five tabs: Household Head Details, Administrative Location Details, Member Details, Household Data, and Enumerator Details.
- Mandatory fields on the Household Head Details tab are: Household Head Name (first, middle, last) and Sex; Date of Birth is optional.
- Mandatory administrative location fields are: Region, Zone, Woreda, Kebele, Gote, and Village (all marked with `*`).
- Member Details are added individually via an "Add Member" sub-form collecting First Name, Last Name (mandatory), Middle Name (optional), Date of Birth, Sex (mandatory), and Relationship with Household Head.
- The Enumerator Details tab captures the enumerator's name (mandatory) and the data collection date (defaults to current date).
- Submitting the form saves the household and returns the user to the Household Dashboard, where the new record appears.

## Terminology introduced

- **Household Dashboard** — the main landing screen of the Registration Portal listing all household records for the logged-in enumerator.
- **Enumerator** — the person who collected the household data; captured as a named field on the registration form.
- **Kebele** — an administrative subdivision used in the location hierarchy (Region → Zone → Woreda → Kebele → Gote → Village).
- **Gote** — a sub-kebele administrative unit in the location hierarchy.
- **Household Head** — the primary registrant of a household; their name and sex are mandatory fields.

## Cross-references

- Social Registry (the module hosting the Registration Portal)
- Online Assisted Registration feature of the Social Registry
- Registration Portal (the service-provider-facing web application)

## Notes for synthesis

- The location hierarchy (Region, Zone, Woreda, Kebele, Gote, Village) appears specific to an Ethiopian administrative geography context; synthesis passes should note this may not generalise to all deployments.
- The "Household Data" tab is mentioned but its fields are not enumerated in this source — described only as "required information in the respective fields." This is a gap; the actual data fields are unknown from this document alone.
- The URL pattern `www.<projectbaseurl>.org/serviceprovider/login` uses a placeholder; the actual base URL is deployment-specific.
