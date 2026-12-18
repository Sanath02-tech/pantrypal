"use client";

import { useEffect, useState } from "react";
import { usePantry } from "@/context/PantryContext";
import { useSettings } from "@/context/SettingsContext";
import { DIETS } from "@/lib/constants";
import { daysUntil, getStatus } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import ErrorMessage from "@/components/ui/ErrorMessage";
import EmptyState from "@/components/ui/EmptyState";
import FormField, { inputClass } from "@/components/ui/FormField";
import AiRecipeCard from "@/components/recipes/AiRecipeCard";

export default function AiChefPage() {
  const { items, loaded, saveRecipe, isSaved } = usePantry();
  const { settings, hydrated } = useSettings();

  const [selected, setSelected] = useState([]); // array of item ids
  const [prefs, setPrefs] = useState({ diet: "Any", maxTime: "30", servings: "2", extra: "" });
  const [recipes, setRecipes] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [error, setError] = useState("");

  // Pre-select items that are expired or expiring soon once the pantry has loaded.
  useEffect(() => {
    if (!loaded) return;
    const urgent = items.filter((it) => getStatus(it) !== "fresh").map((it) => it.id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- default selection depends on loaded context data
    setSelected(urgent.length ? urgent : items.slice(0, 5).map((it) => it.id));
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  // Default preferences from Settings context.
  useEffect(() => {
    if (!hydrated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync defaults from saved settings
    setPrefs((p) => ({ ...p, diet: settings.diet, servings: String(settings.householdSize) }));
  }, [hydrated, settings.diet, settings.householdSize]);

  function toggle(id) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function generate(e) {
    e?.preventDefault();
    if (selected.length === 0) {
      setError("Select at least one ingredient.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      const ingredients = items
        .filter((it) => selected.includes(it.id))
        .map((it) => ({ name: it.name, quantity: `${it.quantity} ${it.unit}`, daysLeft: daysUntil(it.expiryDate) }));

      const res = await fetch("/api/ai/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients, ...prefs, cuisine: settings.cuisine }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setRecipes(data.recipes);
      setStatus("success");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  if (!loaded) return <Spinner />;

  if (items.length === 0)
    return (
      <EmptyState icon="👩‍🍳" title="Add a few pantry items first" description="AI Chef builds recipes from what you already have.">
        <Button href="/pantry/new">Add items</Button>
      </EmptyState>
    );

  const setPref = (k) => (e) => setPrefs((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div>
      <PageHeader
        title="✨ AI Chef"
        subtitle="Pick the ingredients you want to use up. Gemini designs recipes around them, prioritising what expires first."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card as="form" onSubmit={generate} className="flex flex-col gap-5 self-start lg:sticky lg:top-20">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold">Ingredients ({selected.length})</h2>
              <button
                type="button"
                className="text-sm text-brand-600 hover:underline"
                onClick={() => setSelected(selected.length === items.length ? [] : items.map((i) => i.id))}
              >
                {selected.length === items.length ? "Clear" : "Select all"}
              </button>
            </div>
            <div className="flex max-h-64 flex-wrap gap-2 overflow-y-auto">
              {items.map((it) => {
                const on = selected.includes(it.id);
                const st = getStatus(it);
                return (
                  <button
                    type="button"
                    key={it.id}
                    onClick={() => toggle(it.id)}
                    aria-pressed={on}
                    className={`rounded-full px-3 py-1 text-sm ring-1 transition ${
                      on ? "bg-brand-600 text-white ring-brand-600" : "ring-stone-300 hover:bg-stone-100 dark:ring-stone-700 dark:hover:bg-stone-800"
                    }`}
                  >
                    {st === "expired" ? "🔴 " : st === "soon" ? "🟠 " : ""}
                    {it.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Diet" htmlFor="diet">
              <select id="diet" value={prefs.diet} onChange={setPref("diet")} className={inputClass(false)}>
                {DIETS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Servings" htmlFor="servings">
              <input id="servings" type="number" min="1" max="12" value={prefs.servings} onChange={setPref("servings")} className={inputClass(false)} />
            </FormField>
          </div>
          <FormField label="Max cooking time" htmlFor="maxTime">
            <select id="maxTime" value={prefs.maxTime} onChange={setPref("maxTime")} className={inputClass(false)}>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="90">No rush</option>
            </select>
          </FormField>
          <FormField label="Anything else? (optional)" htmlFor="extra">
            <input
              id="extra"
              value={prefs.extra}
              onChange={setPref("extra")}
              maxLength={120}
              placeholder="e.g. kid friendly, no oven, high protein"
              className={inputClass(false)}
            />
          </FormField>
          <Button type="submit" size="lg" disabled={status === "loading"}>
            {status === "loading" ? "Cooking up ideas..." : "✨ Generate recipes"}
          </Button>
        </Card>

        <section className="lg:col-span-2">
          {status === "idle" && (
            <EmptyState icon="👩‍🍳" title="Ready when you are" description="Items marked 🟠 expire soon and 🔴 are past their date (check before using). They're pre-selected for you." />
          )}
          {status === "loading" && <Spinner label="Gemini is creating recipes from your pantry..." />}
          {status === "error" && <ErrorMessage message={error} onRetry={generate} />}
          {status === "success" && (
            <div className="grid gap-4 md:grid-cols-2">
              {recipes.map((r) => (
                <AiRecipeCard key={r.title} recipe={r} saved={isSaved(r.title)} onSave={(rec) => saveRecipe({ ...rec, source: "ai" })} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
