# Lampyr Claude Code Harness

A Windows-friendly, approval-first Claude Code harness for building the Lampyr demo lamp store.

## Confirmed project decisions
- Brand: Lampyr (12 fictional demo lamps)
- Currency: USD
- Database: PostgreSQL only
- ORM: Prisma
- Payments: Stripe test mode only
- Tracker: customer order and delivery tracking
- Dashboard: store-owner role
- Delivery: Standard $9, free from $150; Express $24
- AI mode: approval-based

## What this package contains
- `CLAUDE.md`: always-on project instructions
- `docs/`: requirements, architecture, data model, API and task register
- `.claude/settings.json`: conservative project permissions and hooks
- `.claude/agents/`: specialist subagents
- `.claude/skills/`: repeatable workflows (`/plan-feature`, `/implement-feature`, etc.)
- `scripts/`: PowerShell quality checks, harness validation and bounded AI iteration launcher

## Run the store
See `docs/RELEASE_CHECKLIST.md`. In short: add `.env.local`, then `npm install` and `npm run dev`.

## Install into an existing or new project

1. Extract this ZIP.
2. Copy the **contents** of `Lampyr-Claude-Harness` into your Lampyr project root.
3. Open PowerShell in the project root.
4. Run:

   ```powershell
   Set-ExecutionPolicy -Scope Process Bypass
   .\scripts\Initialize-Lampyr.ps1
   ```

5. Review `.claude/settings.json` and `CLAUDE.md`.
6. Start Claude Code:

   ```powershell
   claude
   ```

7. In Claude Code, run `/doctor`, then ask it to inspect the harness and produce a plan. Do not authorize application implementation until the plan is reviewed.

## Useful commands

```powershell
.\scripts\Validate-Harness.ps1
.\scripts\Quality-Check.ps1
.\scripts\Start-AI-Loop.ps1 -Task "Plan Phase 1 project setup"
```

Inside Claude Code:
- `/plan-feature`
- `/implement-feature`
- `/run-quality-checks`
- `/fix-errors`
- `/review-code`
- `/complete-feature`

## Safety model

This is an approval-first scaffold, not a guarantee that an AI model will autonomously complete a production application. Claude Code's permission engine remains the primary control. The project settings deny access to common secret files and block selected dangerous commands; sensitive operations are explicitly listed as approval-required in the instructions. Review any command and diff before approving it.

The PowerShell AI loop starts an interactive Claude session for one bounded task at a time. It does not use `--dangerously-skip-permissions`, does not auto-approve tool calls, and does not retry indefinitely.

## Notes

- The scaffold does not contain a finished storefront or credentials.
- Stripe test keys must be supplied locally through ignored `.env.local`; never commit them.
- The app's exact package scripts are checked by `Quality-Check.ps1`; edit that script if your package scripts differ.
- Keep this harness under version control after reviewing it.
