# Family sync setup (optional)

Family sync is off by default. The app works fully offline without it. Setup takes about 15 minutes and needs a free Supabase project.

## 1. Create the project

1. Create a project at supabase.com (free tier is enough).
2. Open **SQL Editor**, paste the whole of `supabase/schema.sql`, and run it.
3. Open **Authentication > Providers > Email**, keep email and password on, and turn off **Allow new users to sign up**.
4. Open **Authentication > Users**, click **Add user**, and create the family admin with an email and a strong password. Only the family admin needs this login. The senior never signs in.

## 2. Set the app's environment variables

Create a `.env` file in the project root (it is git-ignored):

```
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=<the anon public key from Project Settings > API>
```

Use only the **anon public** key. Never put the `service_role` key in the app or in any file in this repo. The anon key is safe to ship in the app because the policies in `schema.sql` limit what it can read and write.

Rebuild or restart the app after changing `.env`.

## 3. Turn sync on

On the senior's phone: open **Settings** and switch **Family sync** on. Without the two variables above, the switch does nothing.

## What is sent

Only lesson ids, counters (opened, done, stars), timestamps, and challenge done/confirmed flags, tagged with a random device id that the app creates on the phone. Names, addresses, and phone numbers are never sent.

## Sign-in for the family admin

The `/family` page signs in with the admin's email and password. The access token is kept in `sessionStorage` only, so closing the tab signs the admin out.

## Checking the setup

- Open **Settings** on the phone, turn on Family sync, then complete one lesson.
- In Supabase **Table Editor**, the `progress` table should get a row for that device within about 5 seconds of going online.
