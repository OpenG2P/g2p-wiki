---
title: "Individual APIs — Social Registry"
type: source
slug: source-gitbook-individual-apis
sources: [gitbook/products/registry/registry/social-registry/developer-zone/api/individual-apis.md]
related: []
tags: [api, social-registry, individual, crud, odoo]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/developer-zone/api/individual-apis.md`, part of the OpenG2P Social Registry developer documentation.

## Summary

This source documents the CRUD REST APIs for managing individual registrant records in the OpenG2P Social Registry. Three operations are supported — create, get by ID, and search by ID or name — while delete is explicitly unsupported and must be handled by an administrator. Authentication is session-based, using Odoo's `/web/session/authenticate` endpoint to obtain a session ID that must be passed in subsequent request cookies. The API base path is `/api/v1/registry/individual`, and the full specification is published on Stoplight.

## Key claims

- Individual APIs support Create (POST), Read (GET by ID), and Search (GET by name or ID); Delete is not supported via API.
- Authentication uses Odoo session-based auth: POST credentials to `/web/session/authenticate` (JSON-RPC 2.0 format) to receive a session ID, then pass it as a cookie on subsequent calls.
- Create endpoint: `POST /api/v1/registry/individual` — mandatory fields include `name`, `id_type`, `value`, `expiry_date`, `phone_no`, `given_name`, `addl_name`, `family_name`, `gender`, `birthdate`, `birth_place`, `is_group`.
- Get by ID endpoint: `GET /api/v1/registry/individual/{_id}` — retrieves full individual record by numeric internal ID.
- Search endpoint: `GET /api/v1/registry/individual` — accepts optional `id` or `name` query parameters; returns a list of matching records.
- The `is_group` boolean field on individual records defaults to `false`; it distinguishes individual registrants from group registrants.
- Successful responses (HTTP 200) include computed fields `age`, `phone_sanitized`, `create_date`, and `write_date` not present in the request body.
- Validation errors return HTTP 422 with a structured `detail` array containing `loc`, `msg`, and `type`.
- The full API specification is hosted on Stoplight at `openg2p.stoplight.io/docs/openg2p-social-registry`.

## Terminology introduced

- **Individual registry** — a registrant record in the Social Registry representing a single person (as opposed to a group).
- **is_group** — boolean field on a registry record; `false` for individuals, `true` for group registrants.
- **reg_ids** — array of ID objects on a registry record, each containing `id_type`, `value`, and `expiry_date`.
- **phone_sanitized** — a normalised/cleaned phone number field returned in API responses, derived from the raw `phone_no` input.
- **Session-based authentication** — Odoo's mechanism for API auth, where a session ID cookie replaces a bearer token.

## Cross-references

- OpenG2P Social Registry (the module these APIs belong to)
- Odoo (the underlying platform providing session authentication)
- Group APIs (implied counterpart; `is_group` flag and separate `/registry/group/` path visible in sample cURL)
- Stoplight (external API documentation and specification host)

## Notes for synthesis

- The source notes that `birth_place` is listed with data type "Date Format: YYYY-MM-DD" in the request parameter table, which appears to be a documentation error — birth place is a string (place name), not a date; the sample JSON confirms it is a string.
- The search endpoint URI table shows both `{_id}` and `{name}` path variants, but the sample cURL uses the bare `/api/v1/registry/individual` path with no path parameter, suggesting search parameters are query strings rather than path segments — the source is ambiguous on this point.
- No pagination parameters are documented for the search endpoint; it is unclear whether large result sets are truncated.
- The authentication endpoint method is listed as `GET` in the table but the sample cURL uses `--request GET` while passing a JSON body, which is atypical; it may actually be POST — the source is inconsistent here.
