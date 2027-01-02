# AI Career Coach

Career coaching app built with Next.js, Prisma, PostgreSQL, Clerk, and Gemini. Features include resume tools, interview preparation, cover letters, and a live or demo AI interview.

## Requirements

- Node.js 20 or later
- A PostgreSQL database
- Clerk application keys
- Gemini API key

ElevenLabs is optional and is only needed for live voice interviews.

## Local setup

From this directory:

```bash
npm install
cp .env.example .env
```

Fill in the required variables in `.env`:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk browser key |
| `CLERK_SECRET_KEY` | Clerk server key |
| `GEMINI_API_KEY` | Gemini API key for AI features and interview feedback |
| `ELEVENLABS_API_KEY` | Optional server-side key with permission to create conversation tokens |
| `ELEVENLABS_AGENT_ID` | Optional ElevenLabs Conversational AI agent ID |

The Clerk redirect URL variables are already set in `.env.example`; configure the matching URLs in your Clerk application if needed. Keep secret keys private and do not add `.env` to Git.

Apply the database migrations and start the development server:

```bash
npx prisma migrate deploy
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## AI interview

Sign in and open **AI Interview** from the navigation menu.

- **Try demo interview** works without ElevenLabs credentials. The browser speaks scripted questions using speech synthesis; type responses to continue. Gemini and the database are still needed to generate and save feedback.
- **Start voice interview** uses ElevenLabs Conversational AI. Set `ELEVENLABS_API_KEY` and `ELEVENLABS_AGENT_ID` to enable it. Configure the agent's voice and language in ElevenLabs; the app supplies interview-specific instructions when the session starts.
