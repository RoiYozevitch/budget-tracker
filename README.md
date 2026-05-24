# Budget Tracker

A personal budget tracker built with React, Vite, and Supabase. Supports user accounts so your data is saved in the cloud and accessible from any device.

## Features

- **Income & expense tracking** — categorize entries, add notes and dates
- **Dashboard** — summary cards (total income, expenses, balance), pie chart by category, recent transactions
- **Transaction history** — monthly filter, edit and delete entries
- **Overspend warning** — banner when expenses exceed income
- **Auth** — email + password accounts via Supabase; each user sees only their own data
- **Optimistic UI** — changes appear instantly, synced to the database in the background

## Tech stack

- React 19 + Vite
- Supabase (auth + Postgres with Row Level Security)
- Recharts (pie chart)

## Running locally

1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` in the project root:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
3. Set up the Supabase database — run this in your Supabase SQL Editor:
   ```sql
   CREATE TABLE entries (
     id uuid PRIMARY KEY,
     user_id uuid REFERENCES auth.users NOT NULL,
     type text NOT NULL,
     amount numeric NOT NULL,
     category text NOT NULL,
     date text NOT NULL,
     note text DEFAULT '',
     created_at bigint NOT NULL
   );

   ALTER TABLE entries ENABLE ROW LEVEL SECURITY;

   CREATE POLICY "users_own_entries" ON entries
     FOR ALL
     USING (auth.uid() = user_id)
     WITH CHECK (auth.uid() = user_id);
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```

App runs at **http://localhost:5174**.

## Deploying to the web

Push to GitHub and connect to [Vercel](https://vercel.com) or [Netlify](https://netlify.com). Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in the hosting dashboard. No other config needed — Vite is auto-detected.
