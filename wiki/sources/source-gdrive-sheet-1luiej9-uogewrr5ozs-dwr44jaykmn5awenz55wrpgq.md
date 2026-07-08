---
title: SPAR Portal UI Test Cases (Spreadsheet)
type: source
slug: source-gdrive-sheet-1luiej9-uogewrr5ozs-dwr44jaykmn5awenz55wrpgq
sources:
  - gdrive/sheet-1LUiEJ9_UOgEWRr5oZs-DWr44jAYKMN5aWEnZ55WRPGQ.md
related:
  - entity-spar
tags:
  - spar
  - testing
  - ui
  - qa
  - test-cases
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 00b35caacbc434cc8f0db0809878490faadafe85f3446fc10a11898a3c9383a9
source_urls:
  - >-
    https://docs.google.com/spreadsheets/d/1LUiEJ9_UOgEWRr5oZs-DWr44jAYKMN5aWEnZ55WRPGQ/edit
---
## Origin

Google Drive spreadsheet (id: `1LUiEJ9_UOgEWRr5oZs-DWr44jAYKMN5aWEnZ55WRPGQ`) containing SPAR portal UI test cases; fetched 2026-07-07 from https://docs.google.com/spreadsheets/d/1LUiEJ9_UOgEWRr5oZs-DWr44jAYKMN5aWEnZ55WRPGQ/edit, referenced from Google Drive folder `1OyMyVC2sxCv1FjUxFptYAHPrCS_aRj5J`.

## Summary

This spreadsheet records manual UI test cases for the SPAR (Social Payments Account Registry) beneficiary-facing portal, executed in March 2024. It is structured around five story IDs (SPAR-1 through SPAR-5) covering the landing page, homepage (first-time users), account update flow, returning-user update flow, and the user profile page. Each row captures prerequisites, a test case description, expected and actual results, and a pass/fail status. Several failure cases are linked to bug tracker entries (prefix SSSIM). The majority of tests passed; recurring failures cluster around language-selection persistence and input validation error messaging.

## Key claims

- The SPAR portal login page authenticates via a "Proceed with National ID" button that redirects to e-signet.
- The login page header exposes Support, Contact, and Language options; Support and Contact links were observed as non-functional (Fail) at test time.
- Language selection from a dropdown is functional but does not persist across pages within a session, across user actions, or after a page refresh — logged as bug SSSIM-92.
- First-time users land on a welcome screen stating their account details are not yet mapped to a beneficiary program and are prompted to update account details.
- The portal supports three account types for payment mapping: Bank (Bank + Branch dropdown + Account Number), Mobile Wallet (Wallet Provider dropdown + Phone Number), and Email Wallet (Email ID field); the sheet inconsistently also labels Email Wallet as "M-Pesa" in some scenario descriptions.
- Bank and Mobile Wallet account submissions display a success confirmation message and redirect to a "Thank You" page with a back arrow navigating to the home page.
- Invalid input validation (invalid account number, invalid phone number, invalid email) was tested; validation failures were reported as Fail for Bank account number (returning users), Email Wallet email ID (both first-time and returning users), and Mobile Wallet phone number (returning users) — suggesting these validations were missing or broken at test time.
- The User Profile page (SPAR-5) is read-only — users cannot edit or delete displayed information.
- The profile page displays first name, last name, phone number, email, date of birth, gender, and detailed address; the address section failed its test (Fail), indicating it was not rendering correctly.
- A back arrow on the profile page closes the profile view and returns the user to the page they navigated from.

## Terminology introduced

- **SPAR** — Social Payments Account Registry; the beneficiary self-service portal for selecting a payment account/wallet for social benefit disbursements.
- **UIN** — Unique Identification Number; the national ID credential used to authenticate on the SPAR portal via e-signet.
- **e-signet** — the identity authentication service SPAR delegates login to; users are redirected there after clicking "Proceed with National ID".
- **SSSIM** — bug tracker prefix used for SPAR-related issues (e.g. SSSIM-92, SSSIM-93).
- **Email Wallet** — an account type in SPAR accepting an email address as the payment destination; referred to inconsistently as "M-Pesa" in some test scenario headings, which may indicate a labelling error or a legacy name.

## Cross-references

- SPAR portal (Social Payments Account Registry) — the system under test.
- e-signet — identity provider used for SPAR authentication.
- OpenG2P beneficiary programs — referenced indirectly as the programs to which account details must be mapped.
- Bug tracker with SSSIM prefix — external issue tracker referenced for open bugs.

## Notes for synthesis

- The "Email Wallet" / "M-Pesa" naming inconsistency (Story SPAR-3 scenario group heading says "M-Pesa" but the test steps say "Email wallet") suggests either a copy-paste error in the sheet or that M-Pesa was later replaced by a generic Email Wallet type; synthesis should flag this ambiguity when building an entity page for SPAR.
- Several test cases have blank TestCase or Expected Result cells (Fail rows with no description), limiting traceability for those failures.
- All test executions are dated 03/05/2024; the sheet does not indicate which environment or build version was tested.
- Language persistence (SSSIM-92) appears as a recurring failure across SPAR-1 and SPAR-2 stories — worth tracking as a known limitation in any SPAR entity page.
- The spreadsheet is referenced from a Drive folder but no GitBook page reference is listed, so its lineage within formal documentation is unclear.
