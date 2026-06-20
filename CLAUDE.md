@AGENTS.md

# CLAUDE.md — Cooking To-Do List (PromptWars)

Single source of truth. Read before any work. Keep updated.

## Challenge
AI micro-app that generates a personal cooking to-do list based on the user's day.
A structured meal-planning flow must produce:
1. **Meal plan** — Breakfast / Lunch / Dinner
2. **Grocery list** — consolidated ingredients
3. **Substitutions** — swaps for missing / disliked / costly items
4. **Budget feasibility** — fits the budget; adjusts the plan if not

## Approach
**Pure LLM.** Google Gemini returns the full plan as the JSON contract below in one structured call. UI renders from that object — never hardcode results.

## Inputs (minimal)
Day context (busy/normal/relaxed), diet/restrictions, people count, budget (+currency), optional pantry items.

## Output contract
```json
{
  "mealPlan": {
    "breakfast": { "name": "", "ingredients": [{ "item": "", "qty": "", "estCost": 0 }], "timeMins": 0 },
    "lunch":     { "name": "", "ingredients": [], "timeMins": 0 },
    "dinner":    { "name": "", "ingredients": [], "timeMins": 0 }
  },
  "groceryList": [{ "item": "", "qty": "", "estCost": 0 }],
  "substitutions": [{ "original": "", "swap": "", "reason": "" }],
  "budget": { "limit": 0, "estimatedTotal": 0, "feasible": true, "notes": "", "adjustmentsMade": [] }
}
```

## Budget logic
Sum `estCost` → `estimatedTotal`. If over `limit`, cheap-down (swap premium→staple, cut extras, simplify a meal), record each in `adjustmentsMade` + `substitutions`. Still over → `feasible: false` with `notes`.

## Stack
Next.js (App Router) + TypeScript + Tailwind + shadcn/ui. Gemini (`gemini-2.5-flash` via `@google/genai`) called from a server route handler (`/api/chat`) so the key stays server-side. Keep the contract in one shared module. Never commit API keys (use `.env.local`, var `GEMINI_API_KEY`).

## Scoring rubric — check on EVERY change (AI scores this; sum of all 6)
- **Code Quality** (High) — clean, readable, well-structured.
- **Problem Statement Alignment** (High) — hits all 4 outputs + user needs.
- **Security** (Medium) — safe practices, no key leaks, validate input.
- **Efficiency** (Medium) — optimal time & memory; minimal API calls.
- **Testing** (Low) — testable, maintainable.
- **Accessibility** (Low) — usable across users/devices.

Get the two High items right first; never leave Low points on the table.
