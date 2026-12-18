"use client";

import { useMemo, useState } from "react";
import { usePantry } from "@/context/PantryContext";
import { getStatus } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import ItemCard from "@/components/pantry/ItemCard";
import PantryFilters from "@/components/pantry/PantryFilters";

export default function PantryPage() {
  const { items, loaded, removeItem, loadSampleData, clearPantry } = usePantry();
  const [filters, setFilters] = useState({ status: "all", search: "", category: "all", storage: "all" });
  const [toast, setToast] = useState("");

  const counts = useMemo(() => {
    const c = { all: items.length, expired: 0, soon: 0, fresh: 0 };
    items.forEach((it) => c[getStatus(it)]++);
    return c;
  }, [items]);

  const visible = items.filter((it) => {
    if (filters.status !== "all" && getStatus(it) !== filters.status) return false;
    if (filters.category !== "all" && it.category !== filters.category) return false;
    if (filters.storage !== "all" && it.storage !== filters.storage) return false;
    if (filters.search && !it.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  function handleRemove(id, reason) {
    const item = items.find((i) => i.id === id);
    removeItem(id, reason);
    setToast(reason === "used" ? `Nice! ${item.name} used up 🎉` : `${item.name} marked as wasted`);
    setTimeout(() => setToast(""), 2500);
  }

  function handleClear() {
    if (window.confirm("Remove every item from your pantry?")) clearPantry();
  }

  if (!loaded) return <Spinner label="Loading your pantry..." />;

  return (
    <div>
      <PageHeader
        title="My Pantry"
        subtitle="Everything in your kitchen, sorted by what expires first."
        action={
          <>
            {items.length > 0 && (
              <Button variant="ghost" onClick={handleClear}>
                Clear all
              </Button>
            )}
            <Button href="/pantry/new">➕ Add item</Button>
          </>
        }
      />

      {items.length === 0 ? (
        <EmptyState title="No items yet" description="Start by adding something from your fridge.">
          <Button href="/pantry/new">Add item</Button>
          <Button variant="secondary" onClick={loadSampleData}>
            Load sample pantry
          </Button>
        </EmptyState>
      ) : (
        <>
          <PantryFilters filters={filters} onChange={setFilters} counts={counts} />
          {visible.length === 0 ? (
            <EmptyState icon="🔍" title="No items match your filters" />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  onUsed={(id) => handleRemove(id, "used")}
                  onWasted={(id) => handleRemove(id, "wasted")}
                />
              ))}
            </div>
          )}
        </>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full bg-stone-900 px-5 py-2.5 text-sm text-white shadow-lg dark:bg-white dark:text-stone-900">
          {toast}
        </div>
      )}
    </div>
  );
}
