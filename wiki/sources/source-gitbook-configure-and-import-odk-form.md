---
title: "Configure and Import ODK Form (Social Registry User Guide)"
type: source
slug: source-gitbook-configure-and-import-odk-form
sources:
  - gitbook/products/registry/registry/social-registry/features/offline-assisted-registration/odk-importer/user-guide/configure-and-import-odk-form.md
related: []
tags:
  - odk
  - social-registry
  - offline-registration
  - odk-importer
  - user-guide
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/offline-assisted-registration/odk-importer/user-guide/configure-and-import-odk-form.md`, describing how to configure ODK Central connectivity and import ODK form submissions into the Social Registry.

## Summary

This document is a step-by-step procedural guide for the ODK Importer feature of the Social Registry. It explains how to create an ODK Configuration record (supplying a Base URL, credentials, project number, and Form ID) and then create an ODK Import record that links that configuration to a target registry (individual or group), applies a pyjq-based JSON Formatter to transform submission data, and optionally schedules automatic imports on an hourly interval. The guide covers two interactive actions — Test Connection and Import Records — and describes the success and failure feedback for each. Only fields explicitly mapped through the JSON Formatter are written into the SR registries; every ODK form requires its own ODK Importer record.

## Key claims

- The ODK Importer feature lives under the main menu item "ODK" inside the Social Registry UI, which presents two tabs: ODK Import and Configuration.
- An Administrator role is required to access ODK Central integration within the SR.
- Each ODK form must have its own ODK Importer record; one importer cannot serve multiple forms.
- The Configuration tab collects: Name, Base URL, Username, Password, Project (number), and Form ID to identify a specific form on an ODK Central server.
- The ODK Import record links an ODK Config to a Target Registry (Individual or Group) and an optional JSON Formatter written in pyjq syntax.
- An optional "Interval in Hours" field schedules automatic repeated imports; Start/Stop buttons control the scheduled job lifecycle.
- Test Connection verifies reachability of ODK Central from SR and returns a success or error popup.
- Import Records pulls submissions from ODK Central into SR and reports success or "no new records" when nothing has been submitted since the last import.
- Only fields and values customised through the JSON Formatter are stored in the individual or group registries; unformatted fields are not imported.
- The pyjq library (PyPI package `pyjq`) is the required syntax for JSON Formatter expressions.

## Terminology introduced

- **ODK Importer** — the SR module that connects to an ODK Central server and pulls form submissions into the Social Registry; one instance per ODK form.
- **ODK Configuration** — a named record storing the ODK Central connection parameters (URL, credentials, project number, form ID).
- **ODK Import** — a record that binds an ODK Configuration to a target registry and a JSON Formatter, and controls the import schedule.
- **Target Registry** — the SR destination for imported records; valid values are Individual or Groups.
- **JSON Formatter** — a pyjq expression configured on an ODK Import record that transforms raw ODK submission JSON before it is written to the SR registry.
- **Test Connection** — an SR UI action that validates that the ODK Importer can reach ODK Central with the stored credentials.
- **Import Records** — an SR UI action that triggers an immediate pull of new ODK submissions into the SR.
- **Interval in Hours** — an optional field on the ODK Import record that sets the recurring import cadence in hours.

## Cross-references

- Social Registry (SR) — the OpenG2P module that hosts the ODK Importer and the individual/group registries where imported records land.
- ODK Central — the external ODK server that hosts the forms and stores submissions; referenced as the connection target for the ODK Importer.
- Offline Assisted Registration — the parent feature category within the Social Registry that the ODK Importer belongs to.
- pyjq library (PyPI) — the third-party Python library whose syntax governs JSON Formatter expressions.

## Notes for synthesis

- The document describes the UI procedure only; it does not expose the underlying data model, API endpoints, or implementation details of the ODK Importer module.
- The relationship between "ODK Configuration" and "ODK Import" records is one-to-one from a form perspective (each form needs its own importer), but the document does not clarify whether a single ODK Configuration can be reused across multiple ODK Import records pointing to different forms on the same ODK Central server.
- The document mentions a "duplicate" action in an actions icon menu that implies ODK Import records can be copied, but does not explain the use case.
- There is no description of error handling beyond success/failure popups; retry behaviour, logging, or audit trail for failed imports is not covered.
- The JSON Formatter section shows only a screenshot label without an actual sample expression, leaving the exact pyjq mapping syntax undocumented in text form.
