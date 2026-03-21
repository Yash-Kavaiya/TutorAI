# TutorAI — AI-Enhanced Tutor Marketplace

A production-ready tutor marketplace website powered by Claude AI, built with Next.js 14, MongoDB, and Stripe.

## Features

### Core Platform
- **Tutor Search & Discovery** — Filter by subject, location, price, rating, teaching mode
- **Tutor Profiles** — Detailed profiles with education, certifications, availability, and reviews
- **Booking System** — Real-time availability, session scheduling, conflict detection
- **Payments** — Stripe integration (test mode) with webhooks
- **Auth** — Email/password + Google OAuth via NextAuth.js

### AI Features (Claude claude-sonnet-4-6)
- **AI Tutor Matching** — Natural language search → semantic tutor matching with personalized match reasons
- **AI Homework Helper** — 24/7 streaming chat assistant for instant educational help
- **AI Lesson Planner** — Generate customized lesson plans for any subject/level/duration

### Design
- USA patriotic color theme (Navy Blue #0033A0, Crimson Red #DC143C, Gold #FFD700)
- Fully responsive (mobile-first)
- WCAG 2.1 AA accessibility compliance
- Dark skeleton loading states

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Database | MongoDB Atlas + Mongoose |
| Auth | NextAuth.js v5 |
| AI | Anthropic Claude API (claude-sonnet-4-6) |
| Payments | Stripe |
| State | Zustand + TanStack React Query |
| Validation | Zod + React Hook Form |

## Getting Started

### 1. Install
```bash
npm install
```

### 2. Environment Variables
Copy `.env.example` to `.env.local` and fill in all values:
```bash
cp .env.example .env.local
```

Required variables:
- `MONGODB_URI` — MongoDB Atlas connection string
- `AUTH_SECRET` — Random 32+ char string: `openssl rand -base64 32`
- `ANTHROPIC_API_KEY` — From console.anthropic.com
- `STRIPE_SECRET_KEY` — Stripe test secret key
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Stripe publishable key

### 3. Seed Development Data
```bash
npm run seed
```
Creates 10 realistic tutor profiles for development.

### 4. Run Development Server
```bash
npm run dev
```
Open http://localhost:3000

## Project Structure

```
src/
├── app/          # Next.js App Router pages & API routes
├── components/   # React components (ui, layout, home, tutors, ai, booking, dashboard)
├── lib/          # Business logic (db, auth, ai, stripe, validations, utils)
├── models/       # Mongoose schemas (User, TutorProfile, Booking, Review, LessonPlan)
├── hooks/        # Custom React hooks (useAIChat, useToast)
├── store/        # Zustand state stores
└── types/        # TypeScript type definitions
```

## AI Integration

All AI features use `claude-sonnet-4-6`:

1. **Chat** (`POST /api/ai/chat`) — Streaming homework help
2. **Lesson Plans** (`POST /api/ai/lesson-plan`) — Structured JSON generation
3. **Tutor Matching** (`POST /api/ai/match`) — Semantic re-ranking of tutors

Rate limiting: 10 AI requests/minute per IP.

## Deployment

Deploy to Vercel — add all environment variables in the Vercel dashboard.
MongoDB: Create a free cluster at cloud.mongodb.com and use the connection string.
