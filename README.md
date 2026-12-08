# BandBridge IELTS Exam Portal — starter repository

A Next.js + TypeScript starter for a paid IELTS Academic mock-examination platform.

## Product decisions
- Audience: BandBridge IELTS students
- Access: paid, entitlement-based
- Backend: Supabase (Auth, PostgreSQL, Storage)
- Hosting: Vercel
- Proctoring: intentionally deferred to a later phase
- Modules: Listening, Reading, Writing, Speaking

## Included in this starter
- Branded responsive landing page (navy / teal / white direction)
- Next.js App Router project structure
- Supabase browser and server client helpers
- Initial PostgreSQL schema and row-level security policies
- Data model for profiles, products, payments, entitlements, exams, sections, attempts, responses and question bank
- Environment variable template

## Not production-ready yet
This is an initial scaffold, not a live examination system. Login, payment gateway integration, timed exam delivery, server-side answer saving, objective marking, examiner workflows, result reports and proctoring still need implementation and testing. Do not sell access or use real student data until those pieces and the security review are complete.

## 1. Create the GitHub repository
1. Sign in to GitHub.
2. Create a new **private** repository named `bandbridge-ielts-exam-portal`.
3. Do not initialise it with a README, .gitignore or licence (this starter already contains them).
4. Extract this ZIP and upload the contents of the `bandbridge-ielts-portal` folder to the repository root, or push it using Git.

## 2. Create the Supabase project
1. Create a new Supabase project dedicated to this portal.
2. Keep database credentials private.
3. Open **SQL Editor** and run `supabase/migrations/0001_initial_schema.sql`.
4. In Project Settings → API, copy the Project URL and publishable/anon key.
5. Configure Authentication → URL Configuration with your local URL (`http://localhost:3000`) and, later, your production domain.

## 3. Configure local development
1. Install Node.js LTS.
2. Copy `.env.example` to `.env.local`.
3. Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## 4. Deploy to Vercel
1. Import the private GitHub repository into Vercel.
2. Add the two Supabase environment variables in Vercel project settings.
3. Deploy. Configure the resulting domain in Supabase Auth URL settings.

## Suggested implementation order
1. Supabase authentication and role-aware profiles.
2. Admin product, payment verification and entitlement management.
3. Exam authoring and question bank.
4. Exam attempt lifecycle: start, section timing, autosave, submit and expiry.
5. Listening/Reading auto-marking with validated answer keys.
6. Writing/Speaking examiner workflow and rubric-based feedback.
7. Student results and downloadable reports.
8. Payment gateway integration after choosing the provider.
9. Proctoring as a separate, consent-based module.

## Security and assessment notes
- Never put the Supabase service-role key in a `NEXT_PUBLIC_` variable or browser code.
- Enforce exam start, time limits, submission and marking on the server; client timers are display aids only.
- Do not send answer keys to the student browser before submission.
- Use private Supabase Storage buckets and signed URLs for exam audio and protected assets.
- Use original or appropriately licensed exam content. This is an independent IELTS preparation/mock platform, not an official IELTS test or certificate.
- Treat automated Writing/Speaking scores as indicative unless validated and reviewed by a qualified human examiner.
- Add data-retention, privacy, consent and refund policies before launch.
