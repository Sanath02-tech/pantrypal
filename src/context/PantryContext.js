"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getStatus, samplePantry, uid } from "@/lib/utils";

const ITEMS_KEY = "pantrypal.items";
const SAVED_KEY = "pantrypal.savedRecipes";
const STATS_KEY = "pantrypal.stats";

const PantryContext = createContext(null);

function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

export function PantryProvider({ children }) {
  const [items, setItems] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [stats, setStats] = useState({ used: 0, wasted: 0 });
  const [loaded, setLoaded] = useState(false);

  // Load everything from localStorage once.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only available after mount */
    setItems(load(ITEMS_KEY, []));
    setSavedRecipes(load(SAVED_KEY, []));
    setStats(load(STATS_KEY, { used: 0, wasted: 0 }));
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
    localStorage.setItem(SAVED_KEY, JSON.stringify(savedRecipes));
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  }, [items, savedRecipes, stats, loaded]);

  // ---- Pantry item CRUD ----
  function addItem(data) {
    const item = { ...data, id: uid(), quantity: Number(data.quantity), createdAt: Date.now() };
    setItems((prev) => [item, ...prev]);
    return item;
  }

  function updateItem(id, data) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...data, quantity: Number(data.quantity ?? it.quantity) } : it)));
  }

  /** reason: "used" | "wasted" | undefined. Tracks how much food was saved vs thrown away. */
  function removeItem(id, reason) {
    setItems((prev) => prev.filter((it) => it.id !== id));
    if (reason) setStats((prev) => ({ ...prev, [reason]: prev[reason] + 1 }));
  }

  function getItem(id) {
    return items.find((it) => it.id === id);
  }

  function loadSampleData() {
    setItems(samplePantry());
  }

  function clearPantry() {
    setItems([]);
    setStats({ used: 0, wasted: 0 });
  }

  // ---- Saved recipes CRUD ----
  function saveRecipe(recipe) {
    setSavedRecipes((prev) =>
      prev.some((r) => r.title === recipe.title) ? prev : [{ ...recipe, id: uid(), savedAt: Date.now() }, ...prev]
    );
  }

  function removeRecipe(id) {
    setSavedRecipes((prev) => prev.filter((r) => r.id !== id));
  }

  function isSaved(title) {
    return savedRecipes.some((r) => r.title === title);
  }

  // Derived data, sorted by soonest expiry.
  const sortedItems = useMemo(() => [...items].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate)), [items]);
  const expiringItems = useMemo(() => sortedItems.filter((it) => getStatus(it) === "soon"), [sortedItems]);
  const expiredItems = useMemo(() => sortedItems.filter((it) => getStatus(it) === "expired"), [sortedItems]);

  const value = {
    items: sortedItems,
    expiringItems,
    expiredItems,
    savedRecipes,
    stats,
    loaded,
    addItem,
    updateItem,
    removeItem,
    getItem,
    loadSampleData,
    clearPantry,
    saveRecipe,
    removeRecipe,
    isSaved,
  };

  return <PantryContext.Provider value={value}>{children}</PantryContext.Provider>;
}

export function usePantry() {
  const ctx = useContext(PantryContext);
  if (!ctx) throw new Error("usePantry must be used inside <PantryProvider>");
  return ctx;
}
