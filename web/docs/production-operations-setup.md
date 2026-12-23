# Production operations setup

## Verified December 23, 2026

- `main` requires a pull request, an up-to-date passing `web` CI check and resolved conversations, including for administrators. Force pushes and branch deletion are blocked. No additional reviewer is required for this single-maintainer repository.
- Neon project `gentle-unit-59250412`, production branch `br-wandering-rain-ah0kls31`, has a manual snapshot captured at 14:34:02 UTC. The console confirmed creation. It has no expiry.
- Neon Free currently retains six hours of history and permits one manual snapshot. Scheduled snapshots require a plan upgrade; daily backups and a restore drill are not yet verified.
- Vercel environment configuration is blocked by the account's 2FA setup prompt. Do not skip this security step.
- Resend currently shows only `panenkam.com` as a verified sender domain. A Fullside sender choice is pending. No sender from the other product has been reused.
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
