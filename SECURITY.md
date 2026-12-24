# Security

Security fixes target the current `main` release. Keep dependencies and the
deployed application up to date; historical branches are not supported releases.

Report suspected vulnerabilities through GitHub's **Security → Report a
vulnerability** on this repository. Do not post passwords, access tokens,
payment details or personal information in public issues. Include the affected
route, expected behavior, observed behavior and a minimal reproduction using
disposable test accounts. Do not test with another person's account or data.

The project runs Stripe in sandbox until the owner explicitly authorizes a
live-payment rollout. Automated tests use a separate disposable database.
