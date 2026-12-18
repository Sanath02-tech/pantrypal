"use client";

import { useEffect, useState } from "react";
import { usePantry } from "@/context/PantryContext";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import ErrorMessage from "@/components/ui/ErrorMessage";
import EmptyState from "@/components/ui/EmptyState";
import { inputClass } from "@/components/ui/FormField";
import RecipeCard from "@/components/recipes/RecipeCard";

export default function RecipesPage() {
  const { items, loaded } = usePantry();
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // Start with the item that expires first, if there is one.
  useEffect(() => {
    if (!loaded || query) return;
    const first = items[0]?.name.split(" ")[0] || "chicken";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial query depends on loaded pantry
    setQuery(first);
    setInput(first);
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch whenever the query changes. AbortController cancels stale requests.
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    async function run() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/recipes?ingredient=${encodeURIComponent(query)}`, { signal: controller.signal });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load recipes");
        setRecipes(data.meals);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    run();
    return () => controller.abort();
  }, [query, reload]);

  function handleSubmit(e) {
    e.preventDefault();
    const v = input.trim();
    if (v.length < 2) {
      setError("Type at least 2 letters to search.");
      return;
    }
    setQuery(v);
  }

  const chips = [...new Set(items.map((it) => it.name.split(" ")[0]))].slice(0, 8);

  return (
    <div>
      <PageHeader title="Recipe finder" subtitle="Search thousands of real recipes by a main ingredient (powered by TheMealDB)." />

      <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search by ingredient, e.g. paneer, eggs, rice"
          className={inputClass(false)}
          aria-label="Ingredient"
        />
        <Button type="submit">Search</Button>
      </form>

      {chips.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-stone-500">From your pantry:</span>
          {chips.map((c) => (
            <button
              key={c}
              onClick={() => {
                setInput(c);
                setQuery(c);
              }}
              className={`rounded-full px-3 py-1 ring-1 ${
                query === c ? "bg-brand-600 text-white ring-brand-600" : "ring-stone-300 hover:bg-stone-100 dark:ring-stone-700 dark:hover:bg-stone-800"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {loading && <Spinner label={`Finding recipes with ${query}...`} />}
      {!loading && error && <ErrorMessage message={error} onRetry={() => setReload((n) => n + 1)} />}
      {!loading && !error && query && recipes.length === 0 && (
        <EmptyState icon="🍽️" title={`No recipes found for “${query}”`} description="Try a simpler ingredient name like “chicken” or “rice”, or ask AI Chef instead.">
          <Button href="/ai-chef">Ask AI Chef</Button>
        </EmptyState>
      )}
      {!loading && !error && recipes.length > 0 && (
        <>
          <p className="mb-3 text-sm text-stone-500">{recipes.length} recipes with “{query}”</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recipes.map((r) => (
              <RecipeCard key={r.idMeal} recipe={r} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
