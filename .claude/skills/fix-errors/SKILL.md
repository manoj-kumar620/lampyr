---
name: fix-errors
description: Diagnose and repair a specific failing Lampyr check without weakening quality gates.
---

Capture the failing command and full relevant error. Reproduce the failure. Find root cause before editing. Make a minimal fix, add a regression test where appropriate, rerun the failed check and relevant suite. Maximum five repair attempts for the task. Never delete/skip tests, loosen TypeScript or lint settings, or hide errors to obtain a pass. Stop and report if approval or missing external configuration is required.
