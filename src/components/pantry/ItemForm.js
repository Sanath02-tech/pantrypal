"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import FormField, { inputClass } from "@/components/ui/FormField";
import { CATEGORIES, STORAGE_PLACES, UNITS } from "@/lib/constants";
import { addDays, todayISO, validateItem } from "@/lib/utils";

const EMPTY = {
  name: "",
  quantity: "1",
  unit: "pcs",
  category: "",
  storage: "Fridge",
  purchaseDate: "",
  expiryDate: "",
  note: "",
};

/**
 * Controlled form used for both "add" and "edit".
 * Includes an AI-assisted fill: Gemini guesses category, storage and shelf life from the item name.
 */
export default function ItemForm({ initialValues, onSubmit, submitLabel = "Save item", onCancel }) {
  const [values, setValues] = useState(() => ({ ...EMPTY, purchaseDate: todayISO(), ...initialValues }));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [ai, setAi] = useState({ loading: false, error: "", tip: "" });

  function handleChange(e) {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    setValues(next);
    // Re-validate a field live once the user has interacted with it.
    if (touched[name]) setErrors(validateItem(next));
  }

  function handleBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    setErrors(validateItem(values));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validateItem(values);
    setErrors(found);
    setTouched(Object.fromEntries(Object.keys(values).map((k) => [k, true])));
    if (Object.keys(found).length > 0) return;
    onSubmit({ ...values, name: values.name.trim(), note: values.note.trim() });
  }

  async function handleAiFill() {
    if (values.name.trim().length < 2) {
      setErrors((er) => ({ ...er, name: "Type an item name first, then ask AI." }));
      return;
    }
    setAi({ loading: true, error: "", tip: "" });
    try {
      const res = await fetch("/api/ai/item-info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: values.name.trim(), storage: values.storage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI request failed");

      const base = values.purchaseDate || todayISO();
      const next = {
        ...values,
        category: CATEGORIES.some((c) => c.id === data.category) ? data.category : values.category,
        storage: STORAGE_PLACES.includes(data.storage) ? data.storage : values.storage,
        unit: UNITS.includes(data.unit) ? data.unit : values.unit,
        expiryDate: Number(data.shelfLifeDays) > 0 ? addDays(base, Math.round(data.shelfLifeDays)) : values.expiryDate,
      };
      setValues(next);
      setErrors(validateItem(next)); // clear errors the AI just fixed
      setAi({ loading: false, error: "", tip: data.tip ? `${data.tip} (about ${data.shelfLifeDays} days in the ${(data.storage || values.storage).toLowerCase()})` : "" });
    } catch (err) {
      setAi({ loading: false, error: err.message, tip: "" });
    }
  }

  const err = (f) => (touched[f] ? errors[f] : undefined);

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <FormField label="Item name" htmlFor="name" error={err("name")} className="sm:col-span-2">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="name"
            name="name"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g. Paneer, Spinach, Bread"
            className={inputClass(err("name"))}
            autoFocus
          />
          <Button type="button" variant="secondary" onClick={handleAiFill} disabled={ai.loading} className="shrink-0">
            {ai.loading ? "Thinking..." : "✨ AI fill details"}
          </Button>
        </div>
      </FormField>

      {ai.tip && (
        <p className="rounded-lg bg-violet-50 p-3 text-sm text-violet-800 sm:col-span-2 dark:bg-violet-950/40 dark:text-violet-300">
          ✨ {ai.tip}
        </p>
      )}
      {ai.error && <p className="text-sm text-red-600 sm:col-span-2">⚠️ {ai.error}</p>}

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Quantity" htmlFor="quantity" error={err("quantity")}>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min="0"
            step="any"
            value={values.quantity}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClass(err("quantity"))}
          />
        </FormField>
        <FormField label="Unit" htmlFor="unit">
          <select id="unit" name="unit" value={values.unit} onChange={handleChange} className={inputClass(false)}>
            {UNITS.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField label="Category" htmlFor="category" error={err("category")}>
        <select
          id="category"
          name="category"
          value={values.category}
          onChange={handleChange}
          onBlur={handleBlur}
          className={inputClass(err("category"))}
        >
          <option value="">Select a category</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.label}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Stored in" htmlFor="storage" error={err("storage")}>
        <div className="flex flex-wrap gap-2" role="radiogroup" id="storage">
          {STORAGE_PLACES.map((place) => (
            <label
              key={place}
              className={`cursor-pointer rounded-lg px-3 py-2 text-sm ring-1 transition ${
                values.storage === place
                  ? "bg-brand-600 text-white ring-brand-600"
                  : "ring-stone-300 hover:bg-stone-100 dark:ring-stone-700 dark:hover:bg-stone-800"
              }`}
            >
              <input
                type="radio"
                name="storage"
                value={place}
                checked={values.storage === place}
                onChange={handleChange}
                className="sr-only"
              />
              {place}
            </label>
          ))}
        </div>
      </FormField>

      <FormField label="Purchase date" htmlFor="purchaseDate" error={err("purchaseDate")}>
        <input
          id="purchaseDate"
          name="purchaseDate"
          type="date"
          max={todayISO()}
          value={values.purchaseDate}
          onChange={handleChange}
          onBlur={handleBlur}
          className={inputClass(err("purchaseDate"))}
        />
      </FormField>

      <FormField label="Expiry / best-before date" htmlFor="expiryDate" error={err("expiryDate")}>
        <input
          id="expiryDate"
          name="expiryDate"
          type="date"
          value={values.expiryDate}
          onChange={handleChange}
          onBlur={handleBlur}
          className={inputClass(err("expiryDate"))}
        />
      </FormField>

      <FormField
        label="Note (optional)"
        htmlFor="note"
        error={err("note")}
        hint={`${values.note.length}/120`}
        className="sm:col-span-2"
      >
        <input
          id="note"
          name="note"
          value={values.note}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="e.g. Opened on Monday"
          className={inputClass(err("note"))}
        />
      </FormField>

      <div className="flex gap-3 sm:col-span-2">
        <Button type="submit" size="lg">
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" size="lg" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
