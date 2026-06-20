// Shared data contract for the cooking to-do list.
// Both the API route and the UI import from here — never redefine the shape elsewhere.

export type Ingredient = {
  item: string;
  qty: string;
  estCost: number;
};

export type Meal = {
  name: string;
  ingredients: Ingredient[];
  timeMins: number;
};

export type Substitution = {
  original: string;
  swap: string;
  reason: string;
};

export type Budget = {
  limit: number;
  estimatedTotal: number;
  feasible: boolean;
  notes: string;
  adjustmentsMade: string[];
};

export type CookingPlan = {
  mealPlan: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
  };
  groceryList: Ingredient[];
  substitutions: Substitution[];
  budget: Budget;
};

// The fields the assistant collects from the user, in order.
export const PLAN_FIELDS = [
  { key: "dayContext", label: "Your day", hint: "busy, normal, or relaxed" },
  { key: "diet", label: "Diet / restrictions", hint: "e.g. veg, vegan, no nuts" },
  { key: "people", label: "People", hint: "how many you're cooking for" },
  { key: "budget", label: "Budget", hint: "amount + currency, e.g. ₹500" },
  { key: "pantry", label: "Pantry (optional)", hint: "what you already have" },
] as const;

// Structured inputs collected by the plan-builder form.
export type PlanInput = {
  dayContext: string;
  diet: string;
  people: string;
  budget: string;
  currency: string;
  pantry: string;
};

export const EMPTY_PLAN_INPUT: PlanInput = {
  dayContext: "normal",
  diet: "",
  people: "2",
  budget: "",
  currency: "₹",
  pantry: "",
};

// Turn the form into a single natural-language message for the assistant.
export function buildPlanPrompt(i: PlanInput): string {
  const parts = [
    `Plan my full cooking to-do list for a ${i.dayContext} day.`,
    i.diet.trim() && `Diet / restrictions: ${i.diet.trim()}.`,
    i.people.trim() && `Cooking for ${i.people.trim()} people.`,
    i.budget.trim() && `Budget: ${i.currency}${i.budget.trim()}.`,
    i.pantry.trim() && `I already have: ${i.pantry.trim()}.`,
    "Give me the breakfast/lunch/dinner plan, grocery list, substitutions and budget feasibility.",
  ].filter(Boolean);
  return parts.join(" ");
}

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

// API response: assistant reply text, plus the structured plan once it's ready.
export type ChatResponse = {
  reply: string;
  plan: CookingPlan | null;
  source: "gemini" | "mock";
};
