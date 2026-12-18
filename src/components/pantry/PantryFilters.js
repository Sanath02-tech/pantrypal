"use client";

import { CATEGORIES, STORAGE_PLACES } from "@/lib/constants";
import { inputClass } from "@/components/ui/FormField";

const STATUSES = [
  { id: "all", label: "All" },
  { id: "expired", label: "Expired" },
  { id: "soon", label: "Use soon" },
  { id: "fresh", label: "Fresh" },
];

/** Controlled filter bar: all values live in the parent's state object. */
export default function PantryFilters({ filters, onChange, counts }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="mb-6 flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s.id}
            onClick={() => onChange({ ...filters, status: s.id })}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              filters.status === s.id
                ? "bg-brand-600 text-white"
                : "bg-white ring-1 ring-stone-300 hover:bg-stone-100 dark:bg-stone-900 dark:ring-stone-700 dark:hover:bg-stone-800"
            }`}
          >
            {s.label} <span className="opacity-70">({counts[s.id]})</span>
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="search"
          placeholder="Search items..."
          value={filters.search}
          onChange={set("search")}
          className={inputClass(false)}
          aria-label="Search items"
        />
        <select value={filters.category} onChange={set("category")} className={inputClass(false)} aria-label="Category">
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.label}
            </option>
          ))}
        </select>
        <select value={filters.storage} onChange={set("storage")} className={inputClass(false)} aria-label="Storage">
          <option value="all">All storage</option>
          {STORAGE_PLACES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
