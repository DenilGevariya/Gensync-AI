<div align="center">
  <img src="./public/logoff.png" alt="GensyncAI Logo" width="320" />

  <h3>Your AI Career Coach for Professional Success</h3>
  <p>
    An AI-powered career development platform featuring real-time industry insights, ATS resume building &amp; analysis, tailored cover letters, adaptive mock interviews, and interactive learning roadmaps.
  </p>

  <p>
    <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-15.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" /></a>
    <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" /></a>
    <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /></a>
    <a href="https://www.prisma.io/"><img src="https://img.shields.io/badge/Prisma-v7-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" /></a>
    <a href="https://neon.tech/"><img src="https://img.shields.io/badge/PostgreSQL-Neon-00E599?style=for-the-badge&logo=postgresql&logoColor=black" alt="Neon PostgreSQL" /></a>
    <a href="https://clerk.com/"><img src="https://img.shields.io/badge/Auth-Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white" alt="Clerk" /></a>
    <a href="https://ai.google.dev/"><img src="https://img.shields.io/badge/AI-Gemini_2.5_Flash-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini AI" /></a>
    <a href="https://www.inngest.com/"><img src="https://img.shields.io/badge/Jobs-Inngest-6366F1?style=for-the-badge" alt="Inngest" /></a>
  </p>

  <br />
  <img src="./public/banner.jpeg" alt="GensyncAI Platform Banner" width="100%" style="border-radius: 12px;" />
</div>

---

## ✨ Features

| Feature | Description | Route |
| :--- | :--- | :--- |
| 📊 **Industry Insights Dashboard** | AI-generated salary ranges (min/median/max charts), industry growth rates, demand levels, market outlook, and top trending skills refreshed weekly via Inngest cron jobs. | `/dashboard` |
| 📝 **Smart Resume Builder** | Structured resume editor with AI bullet-point enhancement, live Markdown preview/editor, and one-click PDF export. | `/resume` |
| 🔍 **AI Resume Analyzer (ATS)** | Upload a PDF resume with a target job description to extract text (`pdf-parse` + `pdf2json` fallback), compute an ATS score, matched/missing keywords, and actionable improvements. | `/resume-analyzer/upload` & `/resume-analyzer/dashboard` |
| ✉️ **AI Cover Letter Generator** | Generates tailored, markdown-formatted cover letters from your onboarding profile and job description, with full CRUD and preview. | `/ai-cover-letter` |
| 🎯 **Adaptive Interview Prep** | Generates 10 industry- and skill-specific MCQ quizzes, tracks scores over time with trend charts, and provides AI-generated improvement tips on missed questions. | `/interview` & `/interview/mock` |
| 🗺️ **Interactive Career Roadmaps** | Generates structured, multi-step career learning trees rendered as interactive node-and-edge graphs with React Flow (`@xyflow/react`). | `/roadmap/[roadmapid]` |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U["User Browser"] --> MW["Clerk Middleware<br/>(middleware.js)"]
    MW --> APP["Next.js 15 App Router<br/>(Pages & Server Components)"]
    APP --> SA["Next.js Server Actions<br/>(actions/*)"]
    SA --> GEM["Google Gemini 2.5 Flash<br/>(@google/generative-ai)"]
    SA --> PRISMA["Prisma 7 Client<br/>(@prisma/adapter-pg)"]
    PRISMA --> DB[("Neon PostgreSQL")]
    ING["Inngest Weekly Cron<br/>(/api/inngest)"] --> GEM
    ING --> PRISMA
```

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15.5 (App Router, Turbopack, Server Actions) & React 19
- **Styling & UI:** Tailwind CSS v4, Radix UI / shadcn-style components, Lucide Icons, Sonner
- **Authentication:** Clerk (`@clerk/nextjs`) with dark theme & protected route middleware
- **Database & ORM:** PostgreSQL (Neon) + Prisma 7 (`@prisma/client`, `@prisma/adapter-pg`, `pg`)
- **AI Engine:** Google Generative AI (`gemini-2.5-flash`)
- **Background Jobs:** Inngest (`0 0 * * 0` weekly industry insights refresh)
- **Visualization & Editors:** Recharts, `@xyflow/react`, `@uiw/react-md-editor`, `html2pdf.js`
- **PDF Parsing & Validation:** `pdf-parse`, `pdf2json`, React Hook Form, Zod v4

---

## 🗄️ Database Models

Defined in [`prisma/schema.prisma`](./prisma/schema.prisma):

- **`User`** — Synced from Clerk (`clerkUserId`, profile bio, experience, skills, selected `industry`).
- **`IndustryInsight`** — Salary ranges, growth rate, demand level (`HIGH` / `MEDIUM` / `LOW`), market outlook (`POSITIVE` / `NEUTRAL` / `NEGATIVE`), key trends, and recommended skills.
- **`Resume`** — Markdown resume content, ATS score, and feedback (one per user).
- **`ResumeAnalysis`** — Uploaded PDF analysis history with ATS score, matched/missing keywords, strengths, weaknesses, and suggestions.
- **`CoverLetter`** — AI-generated cover letters linked to target company and job title.
- **`Assessment`** — Interview quiz scores, question-by-question review JSON, and AI improvement tips.
- **`Roadmap`** — Generated React Flow node/edge graph JSON per target role or skill.

---

## 📂 Project Structure

```text
Gensync-AI/
├── actions/                  # Next.js Server Actions (AI, DB, PDF parsing)
│   ├── analyzeresume.js
│   ├── cover-letter.js
│   ├── dashboard.js
│   ├── interview.js
│   ├── resume.js
│   ├── roadmap.js
│   └── user.js
├── app/
│   ├── (auth)/               # Clerk sign-in & sign-up routes
│   ├── (main)/               # Protected app routes (dashboard, resume, interview, etc.)
│   ├── api/inngest/          # Inngest webhook & cron handler
│   ├── lib/                  # Zod schemas & markdown helpers
│   ├── globals.css
│   ├── layout.js
│   └── page.jsx              # Public landing page
├── components/               # Header, Hero, ThemeProvider, UI primitives
├── data/                     # Industries, FAQs, features, testimonials
├── hooks/                    # Custom React hooks (useFetch)
├── lib/                      # Prisma client, Clerk user sync, Inngest client/functions
├── prisma/                   # Prisma schema & SQL migrations
├── public/                   # Brand logos and banner assets
├── middleware.js             # Clerk route protection
├── next.config.mjs
├── prisma.config.js
└── vercel.json
```

---

## 🚀 Getting Started

### 1. Prerequisites

- **Node.js** `>= 20` (tested on Node 24)
- **PostgreSQL** database (e.g., [Neon](https://neon.tech))
- **Clerk** account & API keys ([clerk.com](https://clerk.com))
- **Google AI Studio** Gemini API key ([aistudio.google.com](https://aistudio.google.com))

### 2. Clone & Install

```bash
git clone https://github.com/DenilGevariya/Gensync-AI.git
cd Gensync-AI
npm install
```

### 3. Configure Environment Variables

Copy [`.env.example`](./.env.example) to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

```env
# Database (Neon / PostgreSQL)
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Clerk Routing
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/onboarding
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

# Inngest (optional locally, required in production)
INNGEST_EVENT_KEY=your_inngest_event_key
INNGEST_SIGNING_KEY=your_inngest_signing_key
```

### 4. Run Database Migrations & Start Dev Server

```bash
npx prisma migrate deploy
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server with Turbopack |
| `npm run build` | Generate Prisma Client and build production bundle |
| `npm run start` | Start the production Next.js server |
| `npm run lint` | Run ESLint across the codebase |
| `npx prisma validate` | Validate `prisma/schema.prisma` |

---

## ☁️ Deploying to Vercel

1. Push your repository to GitHub (`.env` is gitignored; never commit secrets).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add all environment variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy — the build command (`prisma generate && next build --turbopack`) runs automatically.
5. Add your Vercel deployment URL to **Clerk Dashboard** allowed origins/redirects and sync `/api/inngest` in **Inngest Cloud** if using scheduled insights updates.

---

## 👥 Team Gensync

- **Denil Gevariya**
- **Dhruvi Paghdal**
- **Krushna Kachadiya**
- **Mohit Chaudhari**

---

<div align="center">
  <sub>Built with ❤️ by Team Gensync</sub>
</div>
