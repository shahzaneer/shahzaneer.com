---
title: Disaster recovery for 100+ applications with a 3-hour RTO
summary: The Kubernetes and ArgoCD layer of an active-passive disaster recovery programme for a payments platform.
context: i2c Inc. · global payments platform
kind: professional
company: i2c Inc.
date: 2026-04
order: 4
tags: [Reliability, Kubernetes, ArgoCD, DR]
metrics:
  - value: "<3h"
    label: recovery time (RTO)
  - value: "1h"
    label: data loss window (RPO)
  - value: "3"
    label: DR drills
---

## The problem

A payments platform cannot simply be down. The company set targets for a full site failure: recover in under 3 hours (RTO) and lose no more than 1 hour of data (RPO), across more than 100 applications and 300 batch processes.

## My part

This was a large programme with many teams. I contributed the Kubernetes and ArgoCD layer: making sure the containerised workloads could come up on the standby site, in the right order, from declared state.

## The approach

- **Active-passive (warm standby).** A second site stays ready to take over rather than running live traffic.
- **Declared state.** With GitOps through ArgoCD, the standby site is rebuilt from what is in Git, not from what someone remembers.
- **Runbooks and failover automation.** Written down and scripted, so the switch does not depend on one person being awake.
- **Drills.** We ran 3 disaster recovery drills to prove it worked, and fixed what they exposed.

## Result

Recovery targets of RTO under 3 hours and RPO of 1 hour, covering 300+ batch processes and 100+ applications, rehearsed three times.

## What I took from it

A disaster recovery plan you have not drilled is a hope, not a plan. The drills found more than the design reviews did.
