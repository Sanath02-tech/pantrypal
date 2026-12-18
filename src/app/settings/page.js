"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/context/SettingsContext";
import { usePantry } from "@/context/PantryContext";
import { DIETS } from "@/lib/constants";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import FormField, { inputClass } from "@/components/ui/FormField";

const CUISINES = ["Indian", "South Indian", "Chinese", "Italian", "Mexican", "Mediterranean", "Any"];

export default function SettingsPage() {
  const { settings, updateSettings, hydrated } = useSettings();
  const { loadSampleData, clearPantry } = usePantry();
  const [form, setForm] = useState(settings);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  // Copy saved settings into the form once they are loaded from storage.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync form with context after hydration
    if (hydrated) setForm(settings);
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setSaved(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (form.name.length > 30) errs.name = "Name must be under 30 characters.";
    const size = Number(form.householdSize);
    if (!Number.isInteger(size) || size < 1 || size > 12) errs.householdSize = "Enter a whole number from 1 to 12.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    updateSettings({ ...form, name: form.name.trim(), householdSize: size });
    setSaved(true);
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <PageHeader title="Settings" subtitle="Preferences are shared across the app through React Context." />

      <Card as="form" onSubmit={handleSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
        <FormField label="Your name" htmlFor="name" error={errors.name}>
          <input id="name" name="name" value={form.name} onChange={handleChange} className={inputClass(errors.name)} placeholder="e.g. Sanath" />
        </FormField>
        <FormField label="Household size" htmlFor="householdSize" error={errors.householdSize} hint="Used as default servings">
          <input
            id="householdSize"
            name="householdSize"
            type="number"
            min="1"
            max="12"
            value={form.householdSize}
            onChange={handleChange}
            className={inputClass(errors.householdSize)}
          />
        </FormField>
        <FormField label="Diet" htmlFor="diet">
          <select id="diet" name="diet" value={form.diet} onChange={handleChange} className={inputClass(false)}>
            {DIETS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Favourite cuisine" htmlFor="cuisine">
          <select id="cuisine" name="cuisine" value={form.cuisine} onChange={handleChange} className={inputClass(false)}>
            {CUISINES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Theme" htmlFor="theme">
          <select id="theme" name="theme" value={form.theme} onChange={handleChange} className={inputClass(false)}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </FormField>
        <div className="flex items-center gap-3 sm:col-span-2">
          <Button type="submit">Save settings</Button>
          {saved && <span className="text-sm text-emerald-600">✓ Saved</span>}
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold">Data</h2>
        <p className="mt-1 text-sm text-stone-500">Your pantry is stored in this browser (localStorage).</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={loadSampleData}>
            Load sample pantry
          </Button>
          <Button
            variant="danger"
            onClick={() => window.confirm("Delete all pantry items and stats?") && clearPantry()}
          >
            Reset pantry
          </Button>
        </div>
      </Card>
    </div>
  );
}
