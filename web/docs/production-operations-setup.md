# Production operations setup

## Verified December 23, 2026

- `main` requires a pull request, an up-to-date passing `web` CI check and resolved conversations, including for administrators. Force pushes and branch deletion are blocked. No additional reviewer is required for this single-maintainer repository.
- Neon project `gentle-unit-59250412`, production branch `br-wandering-rain-ah0kls31`, has a manual snapshot captured at 14:34:02 UTC. The console confirmed creation. It has no expiry.
- Neon Free currently retains six hours of history and permits one manual snapshot. Scheduled snapshots require a plan upgrade; daily scheduled backups still need an upgrade. A snapshot was restored to isolated branch `br-cool-king-ahrqx4ij`; read-only checks returned 32 users, 42 games, 96 registrations, 8 payments and 2 membership invoices. This verifies database-level recovery, not a full application failover drill. Production connections were not changed.
- Vercel environment configuration is blocked by the account's 2FA setup prompt. Do not skip this security step.
- The owner purchased `fullside.net` in Cloudflare and authorized using it for the website and transactional email. Resend domain `bf45df00-400a-4136-bdc1-f7b7c3769ba2` has been added; DNS verification and production sender configuration are in progress. No sender from the other product has been reused.
- Stripe remains in sandbox. No billing keys, subscriptions or connected accounts were changed.

## Scheduled checks

`Production health` checks `/api/health` every five minutes and fails unless both the app and database report healthy. It retries transient failures twice and never prints response bodies. GitHub schedules are best effort and can be delayed; this is a baseline monitor, not a five-minute uptime guarantee.

`Scheduled sweep` runs every ten minutes when repository variable `APP_URL` is configured. It needs repository secret `CRON_SECRET` matching Vercel Production. Calls are time-bounded and overlapping workflow runs are serialized. Do not automatically retry this mutation: inspect its failed run first.

Watch the repository's Actions notifications and enable failure emails in GitHub notification settings. Validate receipt of an actual workflow-failure notification before treating alert delivery as configured. Runtime exception, email-provider and webhook alerting still need provider configuration; HTTP readiness alone does not cover these.

## Completion checks

1. Complete Vercel 2FA and configure matching production/repository cron secrets without logging their values. Dispatch the sweep and verify success.
2. Merge and dispatch `Production health`, verify success, and verify failure-notification delivery.
3. Choose a verified transactional sender, configure Resend in production and confirm real verification/reset/offer delivery to authorized test recipients.
4. Select and approve a Neon plan supporting scheduled snapshots. Set daily backups and appropriate retention, restore into an isolated branch, and validate the restored data without overwriting production.
