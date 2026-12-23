---
title: Shift-left security for an AI and blockchain platform
summary: Security gates in every repository, cloud audits and penetration testing, so vulnerabilities are caught before staging, not after release.
context: Alethia AI · AI and blockchain R&D lab
kind: professional
company: Alethia AI
date: 2026-12
order: 2
tags: [DevSecOps, Supply chain, AWS security, Pentesting]
metrics:
  - value: "~90%"
    label: vulnerabilities stopped before staging
  - value: "70+"
    label: CVEs remediated
  - value: "30+"
    label: pentest findings fixed
---

## The problem

Blockchain and AI systems are attractive targets, and a small team ships fast. Security reviews at the end of a release do not keep up, and the software supply chain (the packages every project pulls in) is now a common way in.

## What I built

- **Gates in every repository.** Semgrep for code, Trivy for dependencies and containers, ProjectDiscovery's depx for malicious packages, and custom package-age checks that block brand-new packages, a common trick in supply-chain attacks.
- **AWS security audits.** Reviews across IAM, network exposure, encryption, storage, secrets, logging and configuration, with the findings fixed rather than filed.
- **Hardening.** Blockchain and Web3 infrastructure hardened, remediating 70+ CVEs found through the audits and scanning.
- **Penetration testing.** AI-assisted penetration tests across 4+ production services and apps, before release.

## Result

About 90% of vulnerabilities are now blocked before they reach staging, 70+ CVEs have been remediated, and 30+ vulnerabilities were found and fixed before customers could meet them.
