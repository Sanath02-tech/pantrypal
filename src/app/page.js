"use client";

import { useSettings } from "@/context/SettingsContext";
import { usePantry } from "@/context/PantryContext";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import EmptyState from "@/components/ui/EmptyState";
import Spinner from "@/components/ui/Spinner";
import ItemCard from "@/components/pantry/ItemCard";

export default function DashboardPage() {
  const { settings } = useSettings();
  const { items, expiringItems, expiredItems, savedRecipes, stats, loaded, loadSampleData } = usePantry();

  if (!loaded) return <Spinner label="Loading your pantry..." />;

  const totalRemoved = stats.used + stats.wasted;
  const savedPct = totalRemoved ? Math.round((stats.used / totalRemoved) * 100) : 0;
  const urgent = [...expiredItems, ...expiringItems];

  return (
    <div className="flex flex-col gap-8">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white sm:p-10">
        <p className="text-emerald-100">Hi {settings.name || "there"} 👋</p>
        <h1 className="mt-1 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
          Cook what you have. Waste less.
        </h1>
        <p className="mt-3 max-w-xl text-emerald-50/90">
          A third of food bought at home is thrown away. PantryPal tracks expiry dates and uses AI to turn items about to
          go bad into tonight&apos;s dinner.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/pantry/new" variant="secondary" size="lg">
            ➕ Add item
          </Button>
          <Button href="/ai-chef" size="lg" className="bg-white/15 ring-1 ring-white/40 hover:bg-white/25">
            ✨ Ask AI Chef
          </Button>
        </div>
      </section>

      {/* Stats grid */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon="🧺" label="Items in pantry" value={items.length} />
        <StatCard icon="⏰" label="Use within 3 days" value={expiringItems.length} accent="amber" />
        <StatCard icon="🚫" label="Expired" value={expiredItems.length} accent="red" />
        <StatCard icon="♻️" label="Food saved rate" value={totalRemoved ? `${savedPct}%` : "—"} accent="violet" />
      </section>

      {items.length === 0 ? (
        <EmptyState
          icon="🥕"
          title="Your pantry is empty"
          description="Add what's in your fridge and cupboards, or load sample items to explore the app."
        >
          <Button href="/pantry/new">Add first item</Button>
          <Button variant="secondary" onClick={loadSampleData}>
            Load sample pantry
          </Button>
        </EmptyState>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Use these first</h2>
              <Button href="/pantry" variant="ghost" size="sm">
                View all →
              </Button>
            </div>
            {urgent.length === 0 ? (
              <Card>🎉 Nothing is about to expire. Nice work!</Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {urgent.slice(0, 4).map((item) => (
                  <ItemCard key={item.id} item={item} compact />
                ))}
              </div>
            )}
          </section>

          <aside className="flex flex-col gap-4">
            <Card className="bg-violet-50 ring-violet-200 dark:bg-violet-950/30 dark:ring-violet-900">
              <h3 className="font-semibold">✨ AI Chef</h3>
              <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                {urgent.length > 0
                  ? `You have ${urgent.length} item${urgent.length > 1 ? "s" : ""} to use up. Get recipes built around them.`
                  : "Get recipe ideas from what you already have."}
              </p>
              <Button href="/ai-chef" className="mt-4 w-full">
                Generate recipes
              </Button>
            </Card>
            <Card>
              <h3 className="font-semibold">Your impact</h3>
              <ul className="mt-2 space-y-1 text-sm text-stone-600 dark:text-stone-400">
                <li>✅ {stats.used} items used up</li>
                <li>🗑️ {stats.wasted} items wasted</li>
                <li>⭐ {savedRecipes.length} recipes saved</li>
              </ul>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
