# Mentor AI

Mentor AI is a public-facing, emotion-aware chat companion built with Next.js. It is designed for fast, anonymous conversations in English, Hindi, or Hinglish, with optional local memory and tone-aware replies.

## Features

- Single-page chat experience with instant messaging
- Tone Mirror engine for language, friend/mentor style, and emotional intensity
- Anonymous session continuity via browser storage
- Optional device memory toggle and one-click clear memory
- Dark mode by default, with light mode support
- OpenRouter-compatible OpenAI API integration

## Tech stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Framer Motion
- OpenAI SDK with OpenRouter base URL
- React Markdown
- Sonner toast notifications

## Required files

- `app/api/chat/route.ts` - chat API endpoint
- `lib/openai.ts` - OpenAI/OpenRouter client configuration
- `lib/ai/chat.ts` - AI reply generation logic
- `lib/ai/prompts.ts` - system prompt and message construction
- `components/home/instant-companion.tsx` - chat UI


<img width="1837" height="851" alt="Screenshot 2026-05-09 114056" src="https://github.com/user-attachments/assets/06cfa045-3cd2-4b62-92f6-30c41707c7d4" />
  

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template:

```bash
copy .env.example .env.local
```

3. Update `.env.local` with your values:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
OPENROUTER_API_KEY=your_openrouter_api_key
OPENAI_MODEL=meta-llama/llama-3.3-70b-instruct:free
NEXT_PUBLIC_ENABLE_DEVICE_MEMORY=true
```

4. Run the development server:

```bash
npm run dev
```

5. Open the app in your browser:

```text
http://localhost:3000
```

## Environment variables

- `OPENROUTER_API_KEY` - API key for OpenRouter
- `OPENAI_API_KEY` - alias for OpenRouter API key if you prefer the older name
- `OPENAI_MODEL` - OpenRouter model name, e.g. `meta-llama/llama-3.3-70b-instruct:free`
- `NEXT_PUBLIC_APP_URL` - public app URL used for request headers
- `NEXT_PUBLIC_ENABLE_DEVICE_MEMORY` - optional boolean to enable local memory

## Scripts

- `npm run dev` - start development server
- `npm run build` - build production app
- `npm run start` - run production server
- `npm run lint` - lint the project
- `npm run typecheck` - run TypeScript typecheck

## Deployment

This repo is Vercel-ready.

1. Push the repo to GitHub.
2. Import the repo in Vercel.
3. Set the framework preset to Next.js.
4. Add these environment variables in Vercel:

```env
NEXT_PUBLIC_APP_URL=https://your-vercel-domain.vercel.app
OPENROUTER_API_KEY=your_openrouter_api_key
OPENAI_MODEL=meta-llama/llama-3.3-70b-instruct:free
NEXT_PUBLIC_ENABLE_DEVICE_MEMORY=true
```

5. Deploy. After the first deploy, update `NEXT_PUBLIC_APP_URL` to the final production domain if you use a custom domain.

## Notes

- The chat backend is implemented in `app/api/chat/route.ts`.
- The OpenAI client uses OpenRouter via `https://openrouter.ai/api/v1`.
- If fallback responses appear, verify that `OPENAI_MODEL` and `OPENROUTER_API_KEY` are valid and that your OpenRouter account has credits.
