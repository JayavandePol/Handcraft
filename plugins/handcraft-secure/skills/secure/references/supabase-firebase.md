# Supabase and Firebase

## Supabase

- Row Level Security on every table in an exposed schema, with policies per action that check `auth.uid()` or the tenant. RLS on without a policy refuses everything; `using (true)` allows everything.
- Since 30 October 2026 new tables need an explicit `GRANT` before the Data API reaches them. Old tables keep their grants: check them. Grants and RLS are both needed.
- The service role (secret) key skips RLS: server only.
- Do not base rights on `user_metadata`; users can change it.
- Views and `security definer` functions can skip RLS: check each. Storage buckets need policies.
- Test as anonymous, as user A and as user B.

## Firebase

- Start locked, deny by default. Never `allow read, write: if true`. "Signed in" is not the same as "owner".
- Test rules in the emulator. Enable App Check.
- The web API key is not a secret; service account keys are.
- Cloud Functions check the caller and input; secrets in Secret Manager. Budget alerts.
- Separate projects for development and production.

Sources: https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically, https://firebase.google.com/support/guides/security-checklist
