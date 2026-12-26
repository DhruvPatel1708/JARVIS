# JARVIS

JARVIS includes an AI career coaching web app in `ai-career-coach/`.

## Clone and run

```bash
git clone https://github.com/DhruvPatel1708/JARVIS.git
cd JARVIS/ai-career-coach
npm install
cp .env.example .env
npm run dev
```

Create `ai-career-coach/.env.example` locally with the required environment variable names and replace the placeholders with your own values:

```env
DATABASE_URL=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/onboarding
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/onboarding
GEMINI_API_KEY=
```

Then run:

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open `http://localhost:3000`.