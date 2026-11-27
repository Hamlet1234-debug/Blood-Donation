# Life Saver

## Run locally

1. Install dependencies: `npm install`
2. Ensure `.env` contains `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Start the development server: `npm run dev`
4. Create a production build: `npm run build`

## Access rules

- `/search` (Search Donor) requires an authenticated user.
- `/blood-groups` (Blood Stock) requires an authenticated user.
- `/admin/stock` remains admin-only.
- Guests are redirected to `/login`.

Search Donor excludes the signed-in user's own donor profile and only displays donors who have completed the 90-day interval since their last donation. Registration and admin donor creation include an optional last blood donation date.

Note: These are application-level route restrictions. For full API/database protection, verify Supabase Row Level Security (RLS) policies for the `public_donors` view and `blood_stock` table in the Supabase project.
