# Supabase setup — BP Loyalty

## 1. Create the project
- Sign up at https://supabase.com → **New project** → free tier is fine.
- Note the **Project URL** and **anon public key** (Settings → API).
- Copy them into the frontend `.env`:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

## 2. Apply the schema
- Open **SQL Editor** in the Supabase dashboard.
- Paste the entire contents of `schema.sql` and click **Run**.
- This creates tables, RLS policies, RPC functions, a `user_points` view, and a public `catalog` storage bucket.

## 3. Email confirmations
For fastest onboarding, in **Authentication → Providers → Email**:
- Disable **"Confirm email"** during the early period. Customers will be able to sign up and use the app immediately.
- (Re-enable later if you want stricter verification.)

## 4. Create the first admin
1. Register a normal account from the running app (`/register`).
2. In the Supabase SQL editor, run:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@example.com');
```

(Replace the email with the account you just registered.)

3. Sign in via `/admin/login` in the app.

## 5. Reset password
Customer password resets use Supabase's built-in flow. In **Authentication → URL Configuration** set:
- **Site URL**: your deployed Vercel URL (e.g. `https://bp.vercel.app`)
- **Redirect URLs**: same.

## Notes
- Points are computed live via the `user_points` view summing `transactions.points`; nothing to keep in sync.
- All point writes go through `credit_points` / `adjust_points` RPCs (SECURITY DEFINER, admin-gated). Customers cannot insert into `transactions` directly even though they can read their own rows.
- The `catalog` storage bucket is **public-read** so customers can see images without an authenticated request; only admins can upload/delete.
