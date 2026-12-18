"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { usePantry } from "@/context/PantryContext";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Spinner from "@/components/ui/Spinner";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default function RecipeDetail() {
  const { id } = useParams();
  const { items, saveRecipe, isSaved } = usePantry();
  const [meal, setMeal] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/recipes/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load recipe");
        if (!cancelled) setMeal(data.meal);
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  if (error)
    return (
      <ErrorMessage
        message={error}
        onRetry={() => {
          setError("");
          setAttempt((n) => n + 1);
        }}
      />
    );
  if (!meal) return <Spinner label="Loading recipe..." />;

  const pantryNames = items.map((it) => it.name.toLowerCase());
  const have = (ing) => pantryNames.some((n) => n.includes(ing.toLowerCase()) || ing.toLowerCase().includes(n.split(" ")[0]));
  const haveCount = meal.ingredients.filter((i) => have(i.name)).length;
  const steps = meal.instructions.split(/\r?\n/).map((s) => s.trim()).filter((s) => s.length > 3);
  const saved = isSaved(meal.name);

  return (
    <div className="flex flex-col gap-6">
      <Button href="/recipes" variant="ghost" size="sm" className="self-start">
        ← Back to recipes
      </Button>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl">
          <Image src={meal.image} alt={meal.name} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold">{meal.name}</h1>
          <div className="flex flex-wrap gap-2">
            {meal.category && <Badge tone="violet">{meal.category}</Badge>}
            {meal.area && <Badge>{meal.area}</Badge>}
            <Badge tone="green">
              You have {haveCount}/{meal.ingredients.length} ingredients
            </Badge>
          </div>
          <Card>
            <h2 className="mb-3 font-semibold">Ingredients</h2>
            <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
              {meal.ingredients.map((ing) => (
                <li key={ing.name} className={have(ing.name) ? "font-medium text-emerald-700 dark:text-emerald-400" : ""}>
                  {have(ing.name) ? "✓" : "•"} {ing.measure} {ing.name}
                </li>
              ))}
            </ul>
          </Card>
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={saved}
              onClick={() =>
                saveRecipe({
                  source: "mealdb",
                  mealId: meal.id,
                  title: meal.name,
                  image: meal.image,
                  description: `${meal.area || ""} ${meal.category || ""} recipe`.trim(),
                })
              }
            >
              {saved ? "★ Saved" : "☆ Save recipe"}
            </Button>
            {meal.youtube && (
              <Button variant="secondary" href={meal.youtube} target="_blank" rel="noopener noreferrer">
                ▶ Watch video
              </Button>
            )}
          </div>
        </div>
      </div>

      <Card>
        <h2 className="mb-3 text-xl font-semibold">Method</h2>
        <ol className="ml-5 list-decimal space-y-2 leading-relaxed">
          {steps.map((s, i) => (
            <li key={i}>{s.replace(/^(step\s*)?\d+[.:)]?\s*/i, "")}</li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
