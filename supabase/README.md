# Family sync setup (optional)

Family sync is off by default. The app works fully offline without it. Setup takes about 15 minutes and needs a free Supabase project.

## 1. Create the project with the Supabase CLI

The CLI runs through npx, so nothing is installed globally. Run these from the project root.

```bash
npx supabase@3.5.0 login
npx supabase@3.5.0 projects create sahayi --region ap-south-1
npx supabase@3.5.0 link --project-ref <ref>
npx supabase@3.5.0 db push --remote=<ref> --dry-run
npx supabase@3.5.0 db push --remote=<ref>
npx supabase@3.5.0 config diff --remote=<ref>
npx supabase@3.5.0 config push --remote=<ref>
```

Replace `<ref>` with the project's reference id (shown by `projects create`), without the angle brackets. Passing it every time avoids the project picker, which may default to another project in your account.

- `login` opens a browser to sign in to your own Supabase account.
- `projects create` asks you for a database password. Keep it in your password manager.
- Without `--remote`, `db push` targets a local Docker database. With it, `db push` applies `supabase/migrations/` (tables, row level security, the confirmed trigger).
- `config push` applies `supabase/config.jsonc`. Run `config diff` first: the only changes should be `enable_signup` turning off and `site_url`. Everything else in the file matches the hosted defaults. Turning off public sign-up means only accounts you add can open `/family`.

Then add the family admin login: in the Supabase dashboard open **Authentication > Users > Add user** and create it with an email and a strong password. Only the family admin needs this login. The senior never signs in.

## 2. Set the app's environment variables

Get the anon public key (the project URL is https://<ref>.supabase.co):

```bash
npx supabase@3.5.0 projects api-keys --remote=<ref>
```

For the live site, add them as repository secrets named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Settings > Secrets and variables > Actions, or `gh secret set VITE_SUPABASE_URL`). The deploy workflow passes them to the build.

For local development, put the same two lines in a `.env` file in the project root (it is git-ignored):

```
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon public key>
```

Use only the **anon public** key. Never put the `service_role` key in the app, a secret used by the build, or any file in this repo. The anon key is safe to ship because the policies in the migration limit what it can read and write.

## Local database for testing

With Docker running, `npx supabase@3.5.0 start` runs a local Supabase and applies the migrations. It prints a local URL and anon key you can put in `.env`. Stop it with `npx supabase@3.5.0 stop`.

## 3. Turn sync on

On the senior's phone: open **Settings** and switch **Family sync** on. Without the two variables above, the switch does nothing.

## What is sent

Only lesson ids, counters (opened, done, stars), timestamps, and challenge done/confirmed flags, tagged with a random device id that the app creates on the phone. Names, addresses, and phone numbers are never sent.

## Sign-in for the family admin

The `/family` page signs in with the admin's email and password. The access token is kept in `sessionStorage` only, so closing the tab signs the admin out.

## Checking the setup

- Open **Settings** on the phone, turn on Family sync, then complete one lesson.
- In Supabase **Table Editor**, the `progress` table should get a row for that device within about 5 seconds of going online.
