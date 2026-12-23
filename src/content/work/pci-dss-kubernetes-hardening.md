---
title: Hardening 35+ Kubernetes clusters for a PCI DSS audit
summary: How a payments platform's on-prem Kubernetes estate was locked down layer by layer, and passed.
context: i2c Inc. · global payments platform
kind: professional
company: i2c Inc.
date: 2026-04
order: 3
tags: [Kubernetes, Security, PCI DSS, Vault]
metrics:
  - value: "35+"
    label: on-prem clusters
  - value: "Passed"
    label: PCI DSS audit
---

## The problem

Card payments are among the most regulated workloads there are. The platform ran on more than 35 on-prem Kubernetes clusters across development, staging and production, and every one of them sat inside the scope of a PCI DSS audit. Clusters that work are not the same as clusters an auditor will accept.

## My part

I led the security hardening of the clusters as part of the core platform team. The audit itself was a much larger programme across the company; my work was the Kubernetes layer.

## What we hardened

- **Images.** Trivy scanning in the pipeline so vulnerable images never reached a cluster, alongside SonarQube quality gates.
- **Secrets.** Secrets moved into HashiCorp Vault and delivered to workloads through External Secrets Operator, instead of living in manifests or environment files.
- **Access.** RBAC tightened so people and service accounts hold only what they need.
- **Network.** Network policies to limit which workloads can talk to each other.
- **Pods.** Pod security settings so containers run with the least privilege they can.
- **Delivery.** GitOps through ArgoCD, so every change to a cluster is declared, reviewed and traceable.

## Result

The platform passed its PCI DSS audit. The same controls stayed in place afterwards, so compliance became the normal state of the clusters rather than a once-a-year scramble.

## What I took from it

Compliance is easiest when the secure path is also the easiest path. When secrets, images and deployments only flow through automated, audited routes, there is very little left to argue about with an auditor.
