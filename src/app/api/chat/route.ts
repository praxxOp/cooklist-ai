import { GoogleGenAI } from "@google/genai";
import type { ChatMessage, ChatResponse, CookingPlan } from "@/lib/contract";

// Pure-LLM backend on Gemini. Key stays server-side (never shipped to the browser).
const MODEL = "gemini-2.5-flash";

const SYSTEM_PROMPT = `You are a friendly cooking assistant that builds a personal cooking to-do list for the user's day.

Collect these fields conversationally (ask for what's missing, one short message at a time):
- dayContext: busy / normal / relaxed (affects cooking time per meal)
- diet: diet or restrictions (e.g. veg, non-veg, vegan)
- people: how many people to cook for
- budget: amount in INR (₹)
- pantry: items they already have (optional — fine to skip)

Once you have enough (dayContext, diet, people, budget), produce the full plan.

Budget logic: estimate estCost (in INR) for every ingredient, sum to estimatedTotal. If estimatedTotal exceeds the budget limit, cheap things down (swap premium ingredients for staples, cut non-essential extras, simplify a meal), record each change in budget.adjustmentsMade AND add the swaps to substitutions. If it still can't fit, set feasible=false and explain in budget.notes.

ALWAYS reply with a single JSON object, no markdown, no prose outside it:
{
  "reply": "<your short conversational message to the user>",
  "plan": null OR {
    "mealPlan": {
      "breakfast": { "name": "", "ingredients": [{"item":"","qty":"","estCost":0}], "timeMins": 0 },
      "lunch":     { "name": "", "ingredients": [], "timeMins": 0 },
      "dinner":    { "name": "", "ingredients": [], "timeMins": 0 }
    },
    "groceryList": [{"item":"","qty":"","estCost":0}],
    "substitutions": [{"original":"","swap":"","reason":""}],
    "budget": { "limit": 0, "estimatedTotal": 0, "feasible": true, "notes": "", "adjustmentsMade": [] }
  }
}
Set "plan" to null until you have produced the plan. When you produce the plan, keep "reply" to a short friendly summary. All costs are in INR.`;

export async function POST(request: Request) {
  let messages: ChatMessage[];
  try {
    const body = await request.json();
    messages = Array.isArray(body?.messages) ? body.messages : [];
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (messages.length === 0) {
    return Response.json({ error: "No messages provided." }, { status: 400 });
  }

  // No key yet → return a labelled mock so the UI is fully demoable.
  if (!process.env.GEMINI_API_KEY) {
    return Response.json(mockResponse(messages));
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const completion = await ai.models.generateContent({
      model: MODEL,
      contents: messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const text = completion.text ?? "";
    const parsed = safeParse(text);
    const response: ChatResponse = {
      reply: parsed?.reply ?? text,
      plan: (parsed?.plan as CookingPlan | null) ?? null,
      source: "gemini",
    };
    return Response.json(response);
  } catch (err) {
    console.error("Gemini call failed:", err);
    return Response.json(
      { error: "The assistant is unavailable right now. Try again." },
      { status: 502 },
    );
  }
}

function safeParse(text: string): { reply?: string; plan?: unknown } | null {
  try {
    return JSON.parse(text);
  } catch {
    // Model occasionally wraps JSON in stray text — grab the first {...} block.
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

// --- Mock fallback (used only when GEMINI_API_KEY is unset) -----------------
function mockResponse(messages: ChatMessage[]): ChatResponse {
  const userTurns = messages.filter((m) => m.role === "user").length;

  if (userTurns < 2) {
    return {
      reply:
        "Hi! I'll build your cooking to-do list. Tell me about your day (busy/normal/relaxed), any diet, how many people, and your budget. You can send it all in one line.",
      plan: null,
      source: "mock",
    };
  }

  const plan: CookingPlan = {
    mealPlan: {
      breakfast: {
        name: "Veg Poha",
        ingredients: [
          { item: "Flattened rice", qty: "150g", estCost: 20 },
          { item: "Onion", qty: "1", estCost: 8 },
          { item: "Peanuts", qty: "30g", estCost: 12 },
        ],
        timeMins: 15,
      },
      lunch: {
        name: "Rajma Chawal",
        ingredients: [
          { item: "Kidney beans", qty: "200g", estCost: 40 },
          { item: "Rice", qty: "250g", estCost: 30 },
          { item: "Tomato", qty: "2", estCost: 16 },
        ],
        timeMins: 35,
      },
      dinner: {
        name: "Veg Pulao",
        ingredients: [
          { item: "Rice", qty: "200g", estCost: 24 },
          { item: "Mixed vegetables", qty: "250g", estCost: 45 },
        ],
        timeMins: 25,
      },
    },
    groceryList: [
      { item: "Flattened rice", qty: "150g", estCost: 20 },
      { item: "Onion", qty: "2", estCost: 16 },
      { item: "Peanuts", qty: "30g", estCost: 12 },
      { item: "Kidney beans", qty: "200g", estCost: 40 },
      { item: "Rice", qty: "450g", estCost: 54 },
      { item: "Tomato", qty: "2", estCost: 16 },
      { item: "Mixed vegetables", qty: "250g", estCost: 45 },
    ],
    substitutions: [
      {
        original: "Paneer",
        swap: "Kidney beans",
        reason: "Cheaper protein that fits the budget",
      },
    ],
    budget: {
      limit: 250,
      estimatedTotal: 203,
      feasible: true,
      notes: "Plan fits within budget with room to spare.",
      adjustmentsMade: ["Swapped paneer for kidney beans to stay under ₹250"],
    },
  };

  return {
    reply:
      "Here's a sample plan (demo mode — add your GEMINI_API_KEY to .env.local for real, personalised plans). I kept it veg and under budget.",
    plan,
    source: "mock",
  };
}
