---
title: "Document Storage — Social Registry"
type: source
slug: source-gitbook-document-storage
sources: [gitbook/products/registry/registry/social-registry/features/document-storage.md]
related: []
tags: [social-registry, document-storage, features, registry]
created: 2026-05-01
updated: 2026-05-01
confidence: low
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/document-storage.md`, part of the OpenG2P Social Registry product documentation.

## Summary

Document Storage is a supporting feature of the Social Registry that allows documents to be attached to registrant records during demographic data collection. Uploaded documents serve as authentication evidence for programs that require proof of status. The feature accepts common file formats including PDF, JPEG, DOC, and PNG. The toolkit collects demographic information alongside the relevant documents and stores both in the Social Registry.

## Key claims

- Document Storage is a feature of Social Registry, not a standalone module.
- Documents can be uploaded at the point of demographic information collection.
- Uploaded documents authenticate data collected for programs requiring proof of status.
- Supported file types include PDF, .jpeg, .doc, and .png (list is non-exhaustive per "and so on").
- The toolkit bundles demographic collection, document attachment, and upload into a single flow.

## Terminology introduced

- **Document Upload** — the named feature within Social Registry for attaching supporting documents to registrant records.

## Cross-references

- Social Registry (the parent product that hosts this feature)
- Registrant (the individual whose demographic data and documents are collected)

## Notes for synthesis

The source is very sparse — three short paragraphs with no technical depth. It does not describe storage backend, access controls, retention policy, or how documents are linked to specific programs or registrant identifiers. The phrase "and so on" for supported file types implies the list is illustrative, not exhaustive. No API endpoints, UI entry points, or configuration parameters are mentioned. Entity synthesis for Social Registry should treat this as a minimal feature description and seek corroborating sources before making strong claims about document storage behaviour.
