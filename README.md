# JARVIS

JARVIS includes an AI career coaching web app in [`ai-career-coach/`](./ai-career-coach/).

## Quick start

```bash
git clone https://github.com/DhruvPatel1708/JARVIS.git
cd JARVIS/ai-career-coach
npm install
cp .env.example .env
```

Edit `.env` with your database, Clerk, and Gemini credentials. ElevenLabs credentials are optional if you only want to try the demo interview. See the [career coach setup guide](./ai-career-coach/README.md) for details.

```bash
npx prisma migrate deploy
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
