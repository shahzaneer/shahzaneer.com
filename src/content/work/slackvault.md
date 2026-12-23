---
title: "SlackVault: an AI agent that is allowed to change secrets"
summary: Letting an AI agent update AWS Secrets Manager from plain-English Slack messages, with hard guardrails and a full audit trail.
context: Personal project · open source
kind: personal
date: 2026-06
order: 10
tags: [AI agents, Security, AWS, EKS]
metrics:
  - value: "3"
    label: layers guarding production
  - value: "100%"
    label: changes audited
---

## The problem

Engineering teams constantly ask DevOps to change environment variables stored in AWS Secrets Manager: "add DB_HOST to the payments app in stage". Each request means logging into the console, finding the right secret and editing it by hand. It is slow, and it pulls engineers away from real work.

## The idea

An AI agent that reads those requests in Slack, understands them, and applies the change itself. The interesting part is not the AI. It is making an agent with write access to secrets safe.

## The guardrails

- **No production, three times over.** The agent only works on `dev` and `stage`. A production request is refused by the validator, blocked again by a path guard in code, and denied a third time by an explicit IAM rule. Any one layer would stop it.
- **The model only reads; code decides.** The language model just extracts intent into a strict JSON schema. A separate validator checks the environment, resolves the app against a registry and decides whether the operation is allowed. That also blunts prompt injection hidden in a Slack message.
- **Verified input.** Every Slack request's HMAC signature and timestamp are checked, and replayed events are dropped.
- **Least privilege.** The pod's IAM role (IRSA) allows only the Secrets Manager actions it needs, with an explicit deny on deleting secrets.
- **Secrets never echoed.** Replies name the keys that changed, never their values.
- **Everything recorded.** Each change is written to an audit log and confirmed in the Slack thread, so the team sees exactly what happened.

## Why it matters

Read-only AI is easy to trust. AI that changes things needs the same rules we apply to people: least privilege, approval boundaries and an audit trail. SlackVault is a small, working example of that idea, and the starting point for [AgentGuard](/work#projects).

The design is documented on [GitHub](https://github.com/shahzaneer/SlackVault).
