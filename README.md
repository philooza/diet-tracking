# Diet Tracking

Personal nutrition tracker and diet coach for Ed.

## What it does

- Day-type calorie targets: rest 1,700; active 1,900; training 1,950; refeed 2,400 kcal.
- Protein target: 130–155g/day, fat 50–60g/day or up to 70g on refeed.
- Meal logging with calories/macros and CSV-ready fields.
- Singapore-local defaults for GYG, Tori-Q, Subway, Tamoya, Qin Ji, Omnivore, McDonald's grilled wraps, and Chick-fil-A Bugis+ grilled options.
- Body check-ins with Navy BF% using fixed height 69 in.
- Supabase Auth + RLS-ready schema.

## Setup

```bash
npm install
cp .env.example .env.local
npm run build
npm run dev
```

Create the Supabase tables by running `supabase-schema.sql` in the Supabase SQL editor or via `psql` once the project is available.

## Environment

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Google OAuth should redirect to:

```text
https://<supabase-project-ref>.supabase.co/auth/v1/callback
```
