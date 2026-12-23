---
title: Automating the lifecycle of 80+ TLS certificates
summary: Ending manual certificate renewals across many clusters with Vault and External Secrets Operator.
context: i2c Inc. · global payments platform
kind: professional
company: i2c Inc.
date: 2026-04
order: 6
tags: [Security, Vault, Kubernetes, Automation]
metrics:
  - value: "80+"
    label: certificates automated
  - value: "0"
    label: manual renewals left
---

## The problem

More than 80 TLS certificates protected services spread across many Kubernetes clusters. Renewing them by hand is slow, easy to forget and, on a payments platform, an expired certificate is an outage.

## My part

I designed and built the automation as part of the platform team's DevSecOps work.

## The approach

- **One source of truth.** Certificates and keys live in HashiCorp Vault, not on disks or in manifests.
- **Delivered, not copied.** External Secrets Operator syncs each certificate from Vault into the clusters that need it, so a renewed certificate reaches every consumer without anyone touching a cluster.
- **Repeatable across clusters.** The same pattern works on every cluster, so adding a new service or cluster does not add new manual work.

## Result

The full lifecycle of 80+ certificates is automated and manual renewals are gone. A public version of the pattern is on [GitHub](https://github.com/shahzaneer/TLS-Certificates-Updation-in-k8s-with-Vault-ESO).
