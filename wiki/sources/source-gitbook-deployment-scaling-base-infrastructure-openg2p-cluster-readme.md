---
title: OpenG2P Cluster — README
type: source
slug: source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-readme
sources:
  - gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/README.md
related: []
tags:
  - deployment
  - kubernetes
  - cluster
  - infrastructure
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: d8f4477c3162f540bbe720320cc99744b783312e3a60235ed009557279628979
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/openg2p-cluster
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/README.md`, part of the OpenG2P deployment scaling documentation.

## Summary

This page is a brief guide introducing the Kubernetes cluster required to host all OpenG2P modules. It outlines the five top-level installation steps: setting up the Kubernetes cluster itself, deploying Prometheus and Grafana for monitoring, deploying Fluentd and OpenSearch for log aggregation, and then installing the individual OpenG2P modules (SocialRegistry, PBMS, SPAR, G2P Bridge, and the OpenG2P Landing Page). The page serves primarily as a navigation index linking to per-component deployment sub-pages.

## Key claims

- All OpenG2P modules reside on a Kubernetes cluster, as depicted in the deployment architecture.
- Required infrastructure components beyond the cluster itself include Prometheus & Grafana (monitoring) and Fluentd & OpenSearch (log aggregation).
- Five OpenG2P modules are installed on the cluster: SocialRegistry, PBMS, SPAR, G2P Bridge, and the OpenG2P Landing Page.

## Terminology introduced

- **OpenG2P Cluster** — the Kubernetes cluster on which all OpenG2P modules are deployed.

## Cross-references

- Kubernetes cluster setup (sub-page: cluster-setup/)
- Prometheus & Grafana (monitoring stack)
- Fluentd & OpenSearch (log aggregation stack)
- SocialRegistry module
- PBMS (Programme and Beneficiary Management System) module
- SPAR module
- G2P Bridge module
- OpenG2P Landing Page

## Notes for synthesis

The page is a thin index with no architectural detail beyond listing required components. Actual configuration and setup instructions live in linked sub-pages. The relationship between this README and the parent deployment architecture page (`../../../`) is referenced but the parent path is not given explicitly.
