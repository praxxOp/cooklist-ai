"use client";

import { useRef, useState } from "react";
import type {
  ChatMessage,
  ChatResponse,
  CookingPlan,
  PlanInput,
} from "@/lib/contract";
import { EMPTY_PLAN_INPUT, buildPlanPrompt } from "@/lib/contract";
import { PlanCard } from "@/components/plan-card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ChefHat,
  History,
  Sparkles,
  Paperclip,
  MicIcon,
  ArrowUp,
  Users,
  Wallet,
  Salad,
  CalendarDays,
  Refrigerator,
} from "lucide-react";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Morning";
  if (h < 17) return "Afternoon";
  return "Evening";
}

export function ChatApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<CookingPlan | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const started = messages.length > 0;

  function reset() {
    setMessages([]);
    setPlan(null);
    setInput("");
  }

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const next: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data: ChatResponse & { error?: string } = await res.json();

      if (data.error) {
        setMessages([...next, { role: "assistant", content: data.error }]);
      } else {
        setMessages([...next, { role: "assistant", content: data.reply }]);
        if (data.plan) setPlan(data.plan);
      }
    } catch {
      setMessages([
        ...next,
        { role: "assistant", content: "Network error — please try again." },
      ]);
    } finally {
      setLoading(false);
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
      });
    }
  }

  return (
    <div className="h-dvh w-full bg-muted/40 p-3 sm:p-4">
      <div className="flex h-full w-full overflow-hidden rounded-3xl border bg-background shadow-sm">
        <main className="flex min-w-0 flex-1 flex-col">
          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
            {!started ? (
              <Hero onGenerate={(i) => send(buildPlanPrompt(i))} loading={loading} />
            ) : (
              <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6">
                {messages.map((m, i) => (
                  <Bubble key={i} role={m.role} content={m.content} />
                ))}
                {plan && <PlanCard plan={plan} />}
                {loading && <Typing />}
              </div>
            )}
          </div>

          {/* Composer pinned to bottom once a chat starts (for follow-up tweaks) */}
          {started && (
            <div className="border-t bg-background/80 backdrop-blur-md">
              <div className="mx-auto w-full max-w-3xl px-4 py-3">
                <Composer
                  input={input}
                  setInput={setInput}
                  onSend={() => send(input)}
                  loading={loading}
                />
                <button
                  onClick={reset}
                  className="mx-auto mt-2 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <History className="size-3.5" /> Start a new plan
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function Hero({
  onGenerate,
  loading,
}: {
  onGenerate: (input: PlanInput) => void;
  loading: boolean;
}) {
  const [form, setForm] = useState<PlanInput>(EMPTY_PLAN_INPUT);
  const set = <K extends keyof PlanInput>(key: K, value: PlanInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col items-center justify-center px-4 py-10 text-center">
      {/* Gradient orb */}
      <div className="relative mb-6 size-32">
        <div className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-br from-emerald-300 via-lime-200 to-amber-200 blur-md" />
        <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-primary/60 via-emerald-200 to-amber-100 opacity-90" />
      </div>

      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Good {getGreeting()}, Chef
      </h1>
      <h2 className="mt-2 text-xl font-bold tracking-tight text-muted-foreground sm:text-2xl">
        Tell me about your day — I&apos;ll{" "}
        <span className="text-primary">cook up a plan.</span>
      </h2>

      {/* Plan-builder form */}
      <Card className="mt-8 w-full text-left">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-primary" /> Build your plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!loading) onGenerate(form);
            }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <Field label="Your day" icon={CalendarDays}>
              <Select value={form.dayContext} onValueChange={(v) => set("dayContext", v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="busy">Busy</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="relaxed">Relaxed</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <Field label="Diet" icon={Salad}>
              <Select value={form.diet} onValueChange={(v) => set("diet", v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Vegetarian">Vegetarian</SelectItem>
                  <SelectItem value="Non-vegetarian">Non-vegetarian</SelectItem>
                  <SelectItem value="Vegan">Vegan</SelectItem>
                  <SelectItem value="Eggetarian">Eggetarian</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <Field label="People" icon={Users}>
              <Input
                inputMode="numeric"
                value={form.people}
                onChange={(e) => set("people", e.target.value.replace(/\D/g, ""))}
                placeholder="2"
              />
            </Field>

            <Field label="Budget" icon={Wallet}>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  ₹
                </span>
                <Input
                  inputMode="numeric"
                  value={form.budget}
                  onChange={(e) => set("budget", e.target.value.replace(/\D/g, ""))}
                  placeholder="500"
                  className="pl-7"
                />
              </div>
            </Field>

            <div className="sm:col-span-2">
              <Field label="Pantry (optional)" icon={Refrigerator}>
                <Input
                  value={form.pantry}
                  onChange={(e) => set("pantry", e.target.value)}
                  placeholder="What you already have — e.g. rice, onions, eggs"
                />
              </Field>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="gap-2 sm:col-span-2"
              size="lg"
            >
              <Sparkles className="size-4" />
              {loading ? "Cooking up your plan…" : "Generate plan"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5" /> {label}
      </Label>
      {children}
    </div>
  );
}

function Composer({
  input,
  setInput,
  onSend,
  loading,
}: {
  input: string;
  setInput: (v: string) => void;
  onSend: () => void;
  loading: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
      className="rounded-3xl border bg-background p-2 shadow-sm"
    >
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (input.trim() && !loading) onSend();
          }
        }}
        rows={1}
        placeholder="Tweak your plan — e.g. make dinner cheaper…"
        aria-label="Message"
        className="max-h-32 min-h-10 w-full resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
      />
      <div className="flex items-center justify-between gap-2 px-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button type="button" variant="ghost" size="icon" className="rounded-full text-muted-foreground">
              <Paperclip className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Attach (coming soon)</TooltipContent>
        </Tooltip>
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon" className="rounded-full text-muted-foreground">
            <MicIcon className="size-4" />
          </Button>
          <Button
            type="submit"
            size="icon"
            disabled={loading || !input.trim()}
            className="size-9 rounded-full"
          >
            <ArrowUp className="size-4" />
          </Button>
        </div>
      </div>
    </form>
  );
}

function Typing() {
  return (
    <div className="flex items-center gap-2 px-1 text-sm text-muted-foreground">
      <span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
      <span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
      <span className="size-2 animate-bounce rounded-full bg-primary" />
    </div>
  );
}

function Bubble({ role, content }: { role: ChatMessage["role"]; content: string }) {
  const isUser = role === "user";
  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl bg-primary px-4 py-2.5 text-sm text-primary-foreground">
          {content}
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-3">
      <Avatar className="size-8 shrink-0">
        <AvatarFallback className="bg-primary/10 text-primary">
          <ChefHat className="size-4" />
        </AvatarFallback>
      </Avatar>
      <div className="max-w-[80%] rounded-2xl bg-muted px-4 py-2.5 text-sm text-foreground">
        {content}
      </div>
    </div>
  );
}
