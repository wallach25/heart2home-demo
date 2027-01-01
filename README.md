# Heart2Home

Bilingual English / French marketplace connecting families across Canada with caregivers, childcare providers, housekeepers, and tutors.

Families can create an account, post jobs, browse worker profiles, save favourites, invite workers, review applicants, and message in the app. Workers can create a profile, browse jobs, apply, respond to invitations, and track applications.

## Local

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

Local development uses PGlite when `DATABASE_URL` is unset. The published app uses its own Postgres database.

Payments, email delivery, and ID or background checks are not connected yet. Password reset codes appear on screen until an email provider is added.
