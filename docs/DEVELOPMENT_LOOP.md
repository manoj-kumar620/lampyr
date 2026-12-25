# Approval-first AI Development Loop

## Loop
1. **Discover** — inspect current code, docs, git status and task dependencies.
2. **Plan** — define one bounded task, impacted files, acceptance criteria and tests.
3. **Approval** — show plan and request approval for architecture changes or gated operations.
4. **Implement** — make a minimal, coherent change.
5. **Verify** — run focused tests, then lint, typecheck and build as appropriate.
6. **Repair** — diagnose failures; at most five repair attempts for one task.
7. **Review** — independent review for security, correctness, accessibility and regression risk.
8. **Record** — update task tracker with evidence and report remaining blockers.

## Stop conditions
- User approval is needed.
- Secrets or production credentials are missing.
- Database operation is destructive or requires migration approval.
- A test failure cannot be confidently diagnosed within five repair attempts.
- The working tree contains unrelated user changes that may be affected.
- Requirements conflict or an external dependency is unavailable.

## Do not
- use `--dangerously-skip-permissions`;
- auto-approve commands;
- run endless unattended loops;
- silently weaken tests, types, lint rules or security checks to get a green result;
- fabricate test results or mark blocked work complete.
