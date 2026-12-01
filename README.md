# Bill Splitter

A simple Next.js app for splitting a bill between friends, item by item.
Tax and tip are shared in proportion to what each person ordered.

- **Split**: add people and items, and choose who shared each item.
- **Log in**: email and password, with no confirmation email.
- **Save**: store a split in your history (you need to be logged in).
- **History**: see and delete your saved splits.
- Light and dark mode.

Data is stored in [Supabase](https://supabase.com). The splitter itself works without logging in.

## Setup

### 1. Create a Supabase project

1. Sign in at [supabase.com](https://supabase.com) and create a new project (the free plan is fine).
2. **Turn off email confirmation:** go to **Authentication → Sign In / Providers → Email**,
   switch off **Confirm email**, and save.
3. **Create the database table:** go to **SQL Editor → New query**, paste everything in
   [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.

### 2. Connect the app

1. In Supabase, open **Project Settings → API** (or click **Connect**) and find the
   **Project URL** and the **anon / public** key.
2. Copy `.env.example` to `.env.local` and paste in both values:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```

   `.env.local` is listed in `.gitignore`, so it won't be committed.
   Never put the **service_role** key in this app.

### 3. Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.
