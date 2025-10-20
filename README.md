# Faceless Playbook — AI

Faceless Playbook — AI is the CreatorCashX control room for faceless YouTube operators. It merges Retrieval-Augmented Generation (RAG) chat, long-form script automation, hook/title ideation, thumbnail briefing, and 30-day publishing orchestration into a single dark ember workspace.

## Feature Matrix

- **RAG Chat** – Streamed answers grounded in indexed CreatorCashX collateral with inline citations.
- **Script Studio** – Generates 8–12 beat long-form scripts with retention devices, B-roll, CTA, and `.json/.md/.srt` exports.
- **Hook Lab** – 20 ranked hooks plus five aligned YouTube title ideas in CSV.
- **Thumbnail Briefs** – Five cinematic briefs with props, contrast, composition, and text cap.
- **30-Day Planner** – Weekly themes, posting windows by region, title ideas, and batching workflow in JSON/Markdown.
- **Admin Ops** – Upload knowledge sources, edit system prompts, and monitor ingestion throughput.
- **Billing & Auth** – Clerk-powered auth + Stripe metered usage (Free/Starter/Pro). Usage stored in PostgreSQL and enforced per request.

## Stack

- **Frontend:** Next.js 14 App Router, TypeScript, TailwindCSS, shadcn/ui patterns, Framer Motion.
- **Backend:** Next.js Route Handlers, Prisma ORM, pgvector for embeddings, Zod validation, in-memory rate limiting, streaming responses.
- **Auth:** Clerk (single-seat MVP).
- **Billing:** Stripe subscriptions + metered usage per successful generation.
- **Database:** Supabase PostgreSQL + pgvector extension.
- **Storage:** Cloudflare R2 (S3-compatible) placeholders for future exports.
- **Analytics:** PostHog client instrumentation.
- **AI:** OpenAI GPT-4o/4.1 (Responses API) + text-embedding-3-large.

## Getting Started

### 1. Install dependencies

```bash
pnpm install
# or
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and update the values:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY`
- `OPENAI_API_KEY`
- `DATABASE_URL` (Supabase connection string with `?pgbouncer=true&connection_limit=1` recommended for serverless)
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_STARTER_PRICE_ID`, `STRIPE_PRO_PRICE_ID`
- `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`
- `R2_*` keys if exporting files to Cloudflare R2
- `NEXT_PUBLIC_APP_URL` base URL for webhooks/links

Never expose secret keys to the client. All environment usage is server-only except `NEXT_PUBLIC_*` keys.

### 3. Database & Prisma

Enable `pgvector` in Supabase:

```sql
create extension if not exists vector;
```

Push the Prisma schema:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

(Optional) Seed a project/user:

```bash
npx prisma db seed
```

> **Note:** The Prisma schema stores embeddings in a `vector` column. Ensure your Supabase pooler supports `pgvector`.

### 4. Seeding knowledge base

1. Collect PDFs/txt/md assets and extract text.
2. Use the Admin dashboard or CLI to call `POST /api/admin/upload` with `{ source, topic, stance, content }`.
3. Each upload is chunked (800 tokens, 120 overlap), embedded with OpenAI, and stored in `DocChunk`.
4. Chat retrieval uses semantic similarity + MaxMarginalRelevance before composing system prompts.

### 5. Running locally

```bash
npm run dev
```

Visit `http://localhost:3000`. Landing page is public; `/dashboard/*` routes require Clerk sign-in.

### 6. Running tests

```bash
npm test
```

Vitest covers chunking + prompt loading utilities. Extend as product logic evolves.

### 7. Stripe webhook (local)

Expose your dev server with ngrok and register the webhook endpoint:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### 8. Deployment

- **Web:** Deploy to Vercel. Set all environment variables in Vercel dashboard. Enable `pgbouncer` for Supabase connection.
- **Background jobs (optional):** Deploy `/src/server` workers (e.g., Fly.io) for asynchronous ingestion.
- Configure Stripe webhooks to point to `https://your-domain/api/stripe/webhook`.
- Ensure OpenAI and Supabase network allow Vercel IP ranges or use Vercel secure connections.

### 9. Cost control & rate limiting

- Each generation endpoint validates quota (`User.tokensUsed` vs. plan quota). Plans: Free (3), Starter (40), Pro (180).
- Simple sliding-window limiter (10 req/min chat, 6 req/min script/hooks/thumbs, 4 req/min planner, 3 req/min admin uploads).
- Meter usage after successful responses only.
- Consider adding Redis/Upstash for distributed rate limits before GA.

## How to add new knowledge sources

1. Navigate to **Dashboard → Admin Ops**.
2. Paste clean text (500–1200 tokens per chunk recommended) with metadata.
3. Submit. The system embeds, stores, and makes the knowledge retrievable immediately.
4. For large datasets, automate via the provided `curl` snippet or build a worker that calls `indexDocument` with batched chunks.
5. Monitor Postgres table `DocChunk` to confirm ingestion and adjust chunk size/overlap as needed.

## Sample Workflow (manual QA)

1. **Hooks:** Use Hook Lab with your niche. Expect CSV stream + titles.
2. **Script:** Feed the same niche/goal into Script Studio. Download `.json`, `.md`, `.srt`.
3. **Planner:** Run the 30-day planner for EU/US audiences. Export Markdown.
4. **Chat:** Ask CreatorCashX-specific queries—responses should stream with citations.

## Folder Structure

```
/ (root)
  prisma/schema.prisma
  src/
    app/
      api/                # Route handlers (chat, scripts, hooks, thumbs, planner, usage, stripe webhook, admin upload)
      dashboard/          # Auth-protected UI (chat, studio, hooks, thumbs, planner, admin)
      layout.tsx          # Global layout, fonts, providers
      page.tsx            # Marketing landing
    components/           # UI atoms/molecules (shadcn-inspired)
    lib/                  # Prisma client, OpenAI helpers, RAG utilities, rate limiter, prompts loader, schema, stripe
    styles/globals.css
    server/               # Reserved for async workers
  public/fp-logo.svg
  tests/                  # Vitest suites
```

## Scripts

- `npm run dev` – Start Next.js dev server.
- `npm run build` – Production build.
- `npm run start` – Launch production server.
- `npm run lint` – ESLint.
- `npm test` – Vitest.

## Notes

- Clerk middleware guards dashboard routes; landing remains public.
- Streaming is simulated via chunked `ReadableStream` responses until native SSE clients are wired.
- Replace placeholder brand assets (logo, fonts) with finalized CreatorCashX art direction before launch.
- Ensure R2 credentials are configured when enabling export uploads.

---

Built with discipline for CreatorCashX — calm power, ember glow.
