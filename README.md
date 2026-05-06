# Moneo AI

Moneo AI is an AI-powered personal finance intelligence assistant for Gen Z and young salaried users in India. It is not a bank, wallet, payment, lending, investment, or accounting product. The MVP focuses on Gmail/SMS signal parsing, personalized insights, financial health scoring, proactive alerts, weekly recaps, and a lightweight AI chat experience.

## Architecture

- `mobile`: Expo React Native app with TypeScript, NativeWind, Zustand, React Query, React Navigation, Reanimated, and Victory Native.
- `backend`: Node.js, Express, TypeScript, Prisma/PostgreSQL, Redis, BullMQ, Firebase Auth verification, Gmail parsing services, OpenAI-backed insight generation, notifications, analytics.
- `packages/contracts`: Shared API and domain types used by both apps.

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Start local infrastructure:

```bash
docker compose up -d postgres redis
```

3. Configure environment:

```bash
cp backend/.env.example backend/.env
cp mobile/.env.example mobile/.env
```

4. Prepare the database:

```bash
npm --workspace backend run prisma:generate
npm --workspace backend run prisma:migrate
npm --workspace backend run seed
```

5. Run the backend:

```bash
npm run dev:backend
```

6. Run the mobile app:

```bash
npm run dev:mobile
```

## External Integrations

The app is production-shaped but developer-friendly:

- Firebase ID tokens are verified when Firebase credentials exist; development can use mock auth through `x-dev-user-id`.
- Gmail uses readonly OAuth scope and stores normalized transaction data, not raw mailbox access tokens in plaintext.
- SMS parsing is Android-only and isolates permission handling in the mobile app.
- OpenAI calls gracefully fall back to curated mock insights when `OPENAI_API_KEY` is missing.
- Notification jobs use BullMQ and Redis; Expo push delivery is isolated behind a provider boundary.

## Privacy Principles

- Request only Gmail readonly, Android `READ_SMS`, and notification permissions.
- Encrypt sensitive OAuth tokens and raw parsed payload references.
- Keep raw email/SMS bodies out of primary product APIs.
- Make permissions transparent during onboarding.
- Do not build payments, transfers, lending, trading, insurance, or investment flows.

## API Surface

- `POST /api/auth/session`
- `GET /api/onboarding/status`
- `POST /api/onboarding/gmail/connect`
- `POST /api/onboarding/sms/complete`
- `GET /api/transactions`
- `POST /api/transactions/sms/import`
- `GET /api/dashboard/feed`
- `GET /api/insights`
- `GET /api/insights/:id`
- `GET /api/score`
- `GET /api/weekly-summary`
- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `POST /api/chat`

See `packages/contracts/src/index.ts` for request and response shapes.
