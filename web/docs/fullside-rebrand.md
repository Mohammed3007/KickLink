# Fullside rebrand

Fullside is the app's product name. The repository and existing deployment still
use their original KickLink identifiers during the transition.

The rebrand updates both wordmarks, marketing and authentication screens,
organizer and admin copy, browser metadata, email templates, and product-name
references in the privacy policy and terms. The existing visual style and
abstract linked-rings mark are retained.

## Release configuration

- Keep the existing app URL until a new domain has been selected and verified.
  Current tester links and Google OAuth callbacks depend on it.
- Change the display name in `EMAIL_FROM` to Fullside while retaining the existing
  verified sender address. The default sender and all email templates use Fullside.
- `NEXT_PUBLIC_LEGAL_NAME` remains the actual legal operator's name. A product
  rename does not change the registered business or its contact address.
- Update the Google OAuth consent-screen app name and Stripe public business
  branding separately. Preserve client IDs, signing secrets, connected accounts,
  subscriptions, price IDs, and existing webhook destinations.
- A later domain change must update the public app URL, OAuth redirect allowlists,
  email links and Stripe return URLs together. Keep the old host available for
  links already shared with testers.

Database names, Docker volumes, existing demo-account emails, analytics
compatibility keys, migration history and archived design references intentionally
retain their original identifiers. No database migration or account reset is
needed for the product-name change.
