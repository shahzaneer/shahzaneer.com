---
title: "Redesigning CI/CD for a payments platform: 15 minutes to under 2"
summary: One templated pipeline that replaced many hand-built ones, across 100+ pipelines.
context: i2c Inc. · global payments platform
kind: professional
company: i2c Inc.
date: 2026-04
order: 5
tags: [CI/CD, TeamCity, Automation, DevSecOps]
metrics:
  - value: "85%+"
    label: faster batch pipelines
  - value: "2 days → 2 h"
    label: new pipeline setup
  - value: "100+"
    label: pipelines run
---

## The problem

The platform ran on more than 100 TeamCity pipelines, many built by hand over years. Batch programs each had their own pipeline, runs were slow, and setting up a pipeline for a new batch program took around two days.

## My part

As technical owner of the DevOps ecosystem, I led the redesign together with the squad leads whose teams depended on it.

## The approach

- **One template, many programs.** A single templated workflow manages multiple batch programs, instead of one pipeline per program.
- **Quality and security built in.** SonarQube and Trivy gates in the path, artifacts in Nexus.
- **Automation around the pipeline.** Shell and Python scripts took client onboarding setup from a few weeks to about an hour.

## Result

Batch pipeline run time fell by 85% or more, from about 15 minutes to under 2. Setting up a pipeline for a new batch program dropped from 2 days to 2 hours.
