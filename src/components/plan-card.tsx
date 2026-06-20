import type { CookingPlan, Meal } from "@/lib/contract";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Coffee,
  Sun,
  Moon,
  ShoppingCart,
  Replace,
  Wallet,
  Clock,
  ArrowRight,
} from "lucide-react";

function money(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

const MEALS = [
  { key: "breakfast", label: "Breakfast", icon: Coffee },
  { key: "lunch", label: "Lunch", icon: Sun },
  { key: "dinner", label: "Dinner", icon: Moon },
] as const;

function MealRow({
  icon: Icon,
  label,
  meal,
}: {
  icon: React.ElementType;
  label: string;
  meal: Meal;
}) {
  const cost = meal.ingredients.reduce((s, i) => s + i.estCost, 0);
  return (
    <div className="flex items-start gap-3 py-3">
      <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium">{meal.name}</p>
          <span className="text-sm font-medium text-muted-foreground">{money(cost)}</span>
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary" className="font-normal">
            {label}
          </Badge>
          <span className="flex items-center gap-1">
            <Clock className="size-3" /> {meal.timeMins} min
          </span>
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {meal.ingredients.map((i) => i.item).join(", ")}
        </p>
      </div>
    </div>
  );
}

export function PlanCard({ plan }: { plan: CookingPlan }) {
  const { mealPlan, groceryList, substitutions, budget } = plan;
  const groceryTotal = groceryList.reduce((s, g) => s + g.estCost, 0);

  return (
    <div className="space-y-4">
      {/* Meal plan */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your cooking to-do list</CardTitle>
        </CardHeader>
        <CardContent className="divide-y pt-0">
          {MEALS.map(({ key, label, icon }) => (
            <MealRow key={key} icon={icon} label={label} meal={mealPlan[key]} />
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Grocery list */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShoppingCart className="size-4 text-primary" /> Grocery list
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groceryList.map((g, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{g.item}</TableCell>
                    <TableCell className="text-muted-foreground">{g.qty}</TableCell>
                    <TableCell className="text-right">{money(g.estCost)}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={2} className="font-medium">
                    Total
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {money(groceryTotal)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {/* Substitutions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Replace className="size-4 text-primary" /> Substitutions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {substitutions.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No swaps needed — your plan works as-is.
                </p>
              ) : (
                <ul className="space-y-3">
                  {substitutions.map((s, i) => (
                    <li key={i} className="text-sm">
                      <div className="flex items-center gap-2 font-medium">
                        <span className="text-muted-foreground line-through">
                          {s.original}
                        </span>
                        <ArrowRight className="size-3.5 text-primary" />
                        <span>{s.swap}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{s.reason}</p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Budget */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <span className="flex items-center gap-2">
                  <Wallet className="size-4 text-primary" /> Budget
                </span>
                <Badge
                  className={
                    budget.feasible
                      ? "bg-green-100 text-green-700 hover:bg-green-100"
                      : "bg-red-100 text-red-700 hover:bg-red-100"
                  }
                >
                  {budget.feasible ? "Fits budget" : "Over budget"}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-2xl font-bold">{money(budget.estimatedTotal)}</span>
                <span className="text-sm text-muted-foreground">
                  of {money(budget.limit)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${budget.feasible ? "bg-primary" : "bg-destructive"}`}
                  style={{
                    width: `${budget.limit > 0 ? Math.min(100, Math.round((budget.estimatedTotal / budget.limit) * 100)) : 0}%`,
                  }}
                />
              </div>
              {budget.notes && (
                <p className="text-xs text-muted-foreground">{budget.notes}</p>
              )}
              {budget.adjustmentsMade.length > 0 && (
                <>
                  <Separator />
                  <ul className="list-inside list-disc space-y-1 text-xs text-muted-foreground">
                    {budget.adjustmentsMade.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
