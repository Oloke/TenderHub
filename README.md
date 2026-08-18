# TenderHub

Starter scaffold for TenderHub — Tender & Procurement Bidding Platform.

Stack:
- Next.js + React + TypeScript
- Tailwind CSS
- Prisma + PostgreSQL

Setup
1. Copy .env.example to .env and fill DATABASE_URL and NEXTAUTH_SECRET and S3 env vars.
2. Install dependencies: npm install
3. Generate Prisma client: npx prisma generate
4. Run migrations / seed (dev): npx prisma migrate dev --name init
5. Start dev server: npm run dev

This branch "init-scaffold" contains a minimal working scaffold with pages, Prisma schema, and basic UI components.
