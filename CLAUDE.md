# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server at http://localhost:5174
npm run build     # production build (output: dist/)
npm run lint      # run ESLint
```

No test runner is configured. Credentials live in `.env.local` (not committed).

## Architecture

React + Vite budget tracker with Supabase for auth and data persistence. All app state lives in `App.jsx` and flows down as props — no Context, no Redux.

### Auth flow

`App.jsx` listens for auth changes via `supabase.auth.onAuthStateChange`. On mount it calls `getSession()` to restore an existing session, sets `authLoading = true` until that resolves, then renders either `<AuthPage />` (not logged in) or the main app. Auth is email + password only; Supabase handles sessions and token refresh automatically.

### Data flow

Entries are fetched from Supabase whenever `user` changes (second `useEffect` in `App.jsx`). All mutations (add/edit/delete) are **optimistic** — React state is updated immediately, then the Supabase call fires async. The DB column is `created_at` (bigint, `Date.now()` ms); on fetch it is renamed to `createdAt` so child components (`Dashboard.jsx`, `Transactions.jsx`) need no changes.

### Supabase table

```sql
entries (id uuid PK, user_id uuid → auth.users, type, amount, category, date, note, created_at bigint)
```

Row Level Security is enabled: users can only read/write their own rows (`auth.uid() = user_id`). The `id` is generated client-side with `crypto.randomUUID()`.

### Data shape in JS

```js
{ id, type: 'income'|'expense', amount, category, date, note, createdAt }
```

### File responsibilities

- `supabase.js` — initializes and exports the Supabase client from `VITE_SUPABASE_*` env vars.
- `AuthPage.jsx` — login/signup form, toggles between modes, no props. Auth state change in Supabase fires `onAuthStateChange` in `App.jsx` automatically on success.
- `App.jsx` — owns all state, auth listener, data loading, all mutations.
- `EntryForm.jsx` — accepts optional `entry` prop to pre-populate for editing. Calls `onSubmit`; parent decides whether it's an add or edit.
- `Dashboard.jsx` — accepts `onAddEntry` prop (to open the modal from the welcome empty state). Shows overspend warning when `totalExpenses > totalIncome`.
- `Transactions.jsx` — monthly filter via local state. Edit + Delete buttons per row.
- `App.css` — single stylesheet. CSS custom properties in `:root`. Do not introduce inline styles for colors or spacing.

### Chart

Recharts `PieChart` with fixed `width={320}` / `height={280}` (not `ResponsiveContainer`) and `isAnimationActive={false}`. This is intentional — `ResponsiveContainer` caused misalignment in headless environments.

### No router

View switching is a `view` state string (`'dashboard' | 'history'`) in `App.jsx`.

## Supabase project

- URL: `https://gppscmffzuojhilsihqx.supabase.co`
- Credentials are in `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- To disable email confirmation for demos: Supabase Dashboard → Authentication → Email → turn off "Enable email confirmations"

## Sibling project

`../Project  3 - Financinal Tracker/` is the original simple version (localStorage only, no auth). Runs on port 5173. Both can run simultaneously.
