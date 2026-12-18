"use client";

import Link from "next/link";
import Image from "next/image";
import { usePantry } from "@/context/PantryContext";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import AiRecipeCard from "@/components/recipes/AiRecipeCard";

export default function SavedPage() {
  const { savedRecipes, removeRecipe, loaded } = usePantry();
  if (!loaded) return <Spinner />;

  const aiRecipes = savedRecipes.filter((r) => r.source === "ai");
  const mealdbRecipes = savedRecipes.filter((r) => r.source === "mealdb");

  return (
    <div>
      <PageHeader title="Saved recipes" subtitle={`${savedRecipes.length} recipe${savedRecipes.length === 1 ? "" : "s"} in your cookbook`} />

      {savedRecipes.length === 0 ? (
        <EmptyState icon="⭐" title="No saved recipes yet" description="Save recipes from AI Chef or the recipe finder to see them here.">
          <Button href="/ai-chef">Open AI Chef</Button>
          <Button href="/recipes" variant="secondary">
            Browse recipes
          </Button>
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-8">
          {aiRecipes.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">✨ From AI Chef</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {aiRecipes.map((r) => (
                  <AiRecipeCard key={r.id} recipe={r} onRemove={removeRecipe} />
                ))}
              </div>
            </section>
          )}
          {mealdbRecipes.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">📖 From the recipe finder</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {mealdbRecipes.map((r) => (
                  <Card key={r.id} className="flex flex-col gap-3 p-0">
                    <Link href={`/recipes/${r.mealId}`} className="relative block aspect-[4/3] overflow-hidden rounded-t-2xl">
                      <Image src={r.image} alt={r.title} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" />
                    </Link>
                    <div className="flex items-center justify-between gap-2 px-4 pb-4">
                      <Link href={`/recipes/${r.mealId}`} className="font-semibold hover:underline">
                        {r.title}
                      </Link>
                      <Button size="sm" variant="ghost" onClick={() => removeRecipe(r.id)} aria-label={`Remove ${r.title}`}>
                        ✕
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
