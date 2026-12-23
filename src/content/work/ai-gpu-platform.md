---
title: Running an AI and GPU platform across five clouds, for half the cost
summary: Building and owning the infrastructure of an AI and blockchain lab as its lead and only DevOps engineer.
context: Alethia AI · AI and blockchain R&D lab
kind: professional
company: Alethia AI
date: 2026-12
order: 1
tags: [AI infrastructure, GPU, AWS, GCP, EKS, Terraform, FinOps]
metrics:
  - value: "40+"
    label: services on EKS
  - value: "100%"
    label: infrastructure as code
  - value: "Up to 50%"
    label: cloud and GPU cost cut
---

## The problem

Alethia AI builds generative AI, blockchain, digital-twin and real-time agentic products. That means GPU-hungry inference next to ordinary web services and blockchain nodes, and a cloud bill that grows faster than the team. There was one infrastructure engineer: me.

## My part

I am the lead and only DevOps engineer. I own the platform end to end: compute, delivery, security, observability and cost.

## What I built

- **One platform, many providers.** AWS and GCP for the core, with GPU capacity from RunPod, Modal and Vast.ai integrated in for inference. High-bandwidth streaming runs on Clouvider, connected to the same footprint.
- **Kubernetes at the centre.** 40+ services on Amazon EKS with Helm and workload autoscaling.
- **Everything as code.** 100% of the infrastructure is in Terraform, and delivery runs through GitHub Actions with Python and Bash automation. Nothing is clicked into existence.
- **Observability.** Prometheus, Grafana and Loki for monitoring, alerting, incident response and capacity planning.

## Cutting the bill

GPU time is the most expensive line on an AI company's invoice. I cut cloud and GPU costs by up to 50% through rightsizing, scheduling workloads to run when they are needed, removing unused resources, and moving suitable work to GPU-marketplace compute after comparing providers on cost and performance.

## Result

The platform carried the launches of the Academy and Nadi products, and I presented it to the Prime Minister of Malaysia.
