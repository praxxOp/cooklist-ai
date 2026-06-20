# 🍳 CookList — AI Cooking To-Do List

An AI micro-app that turns a few details about your day into a complete, budget-aware cooking plan.
Built for **PromptWars** (Google for Developers · Build with AI).

Tell it your day, diet, headcount and budget — it generates a **Breakfast / Lunch / Dinner plan**,
a consolidated **grocery list**, smart **substitutions**, and a **budget feasibility** check that
actually adjusts the plan to fit your money.

---

## ✨ Features

- **Structured meal plan** — Breakfast, Lunch & Dinner with ingredients, quantities and prep time.
- **Grocery list** — consolidated, costed shopping list with a running total.
- **Substitutions** — swaps for missing, disliked or too-expensive ingredients.
- **Budget feasibility logic** — estimates total cost, and if you're over budget it cheaps things
  down (premium → staple swaps, trimmed extras) and reports every adjustment. Fits / Over-budget
  status at a glance.
- **Form-driven, chat-powered** — fill a quick form, get a plan; refine it conversationally afterwards.
- **Demo-safe** — runs in a labelled mock mode with no API key, so the UI is always demoable.

## 🧱 Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | **Next.js 16** (App Router) + TypeScript |
| UI | **Tailwind CSS** + **shadcn/ui**, Satoshi font |
| AI | **Google Gemini** (`gemini-2.5-flash`) via `@google/genai` |
| API | Server **Route Handler** (`/api/chat`) — key stays server-side |

The whole app renders from one shared **JSON contract** ([`src/lib/contract.ts`](src/lib/contract.ts)),
so the model output and the UI never drift apart.

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Add your Gemini API key
cp .env.example .env.local
#   then set GEMINI_API_KEY in .env.local
#   (get a key at https://aistudio.google.com/apikey)

# 3. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **No key?** The app still runs — it returns a clearly-labelled sample plan so the UI is fully demoable.

## 🔌 Environment

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Google Gemini API key (from Google AI Studio). Kept server-side; never exposed to the browser. |

`.env.local` is git-ignored — **never commit real keys.**

## 🧠 How It Works

1. The plan-builder form collects: day context, diet, people, budget, optional pantry.
2. Those fields are composed into a single prompt (`buildPlanPrompt`).
3. `POST /api/chat` sends it to Gemini with a system prompt that enforces the JSON contract and the
   budget logic.
4. The response — `{ reply, plan }` — is rendered: a chat summary plus the structured plan card.

## 📁 Project Structure

```
src/
├── app/
│   ├── api/chat/route.ts   # Gemini call + budget-aware system prompt (+ mock fallback)
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── chat-app.tsx        # Hero form, chat, composer
│   ├── plan-card.tsx       # Meal plan / grocery table / subs / budget
│   └── ui/                 # shadcn components
└── lib/
    └── contract.ts         # Shared types + prompt builder (single source of truth)
```

## 📜 License

Built for a hackathon — use it freely.
