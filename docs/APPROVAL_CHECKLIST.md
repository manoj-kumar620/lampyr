# Approval Checklist

Before approving a sensitive action, Claude must show:
- exact command or change;
- target environment (local/test/staging/production);
- data or files affected;
- expected impact;
- backup/rollback approach;
- tests to run afterward.

## Always require explicit approval
- Prisma migration, database push, reset, seed that changes existing data;
- payment/webhook configuration or any switch away from Stripe test mode;
- authentication provider/session model changes;
- secret or environment file changes;
- major dependency/framework/database changes;
- deletion, force push, history rewrite, deployment or infrastructure change.

## Never approve
- commands that reveal or transmit secrets;
- real card data handling or storage;
- disabling authorization or security checks to pass tests;
- `--dangerously-skip-permissions`;
- production operations from this demo harness.
