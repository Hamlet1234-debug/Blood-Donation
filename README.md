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


## Password reset setup (Supabase)

Password recovery uses Supabase Auth email links. In Supabase Dashboard:

1. Open **Authentication → URL Configuration**.
2. Set **Site URL** to your deployed Vercel website origin (for example `https://your-project.vercel.app`).
3. Add these exact origins/paths to **Redirect URLs**:
   - `http://localhost:5173/reset-password`
   - `http://localhost:5174/reset-password` (if Vite uses port 5174 locally)
   - `https://YOUR-VERCEL-DOMAIN/reset-password`
   Replace `YOUR-VERCEL-DOMAIN` with the real Vercel domain. Add your custom domain too, if used.
4. Under **Authentication → Email Templates → Reset Password**, ensure the action link uses Supabase's `{{ .ConfirmationURL }}` (the default template is suitable).
5. Ensure email sending is configured. Supabase's default email service has rate limits; configure SMTP for production if needed.

Flow: Login → Forgot password → email link → Set New Password → Login with the new password.
