import { SOON_DAYS } from "./constants";

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** Local date as YYYY-MM-DD (no timezone shift). */
export function toISODate(d) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function todayISO() {
  return toISODate(new Date());
}

export function addDays(iso, days) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

/** Whole days from today until the date (negative = already past). */
export function daysUntil(iso) {
  const ms = new Date(iso + "T00:00:00") - new Date(todayISO() + "T00:00:00");
  return Math.round(ms / 86400000);
}

/** "expired" | "soon" | "fresh" */
export function getStatus(item) {
  const d = daysUntil(item.expiryDate);
  if (d < 0) return "expired";
  if (d <= SOON_DAYS) return "soon";
  return "fresh";
}

export function expiryText(iso) {
  const d = daysUntil(iso);
  if (d < -1) return `Expired ${-d} days ago`;
  if (d === -1) return "Expired yesterday";
  if (d === 0) return "Expires today";
  if (d === 1) return "Expires tomorrow";
  return `Expires in ${d} days`;
}

/** Validates the pantry item form. Returns { field: message }. */
export function validateItem(values) {
  const errors = {};
  const name = values.name.trim();
  const qty = Number(values.quantity);

  if (!name) errors.name = "Item name is required.";
  else if (name.length < 2) errors.name = "Name must be at least 2 characters.";
  else if (name.length > 40) errors.name = "Name must be under 40 characters.";

  if (values.quantity === "") errors.quantity = "Quantity is required.";
  else if (Number.isNaN(qty) || qty <= 0) errors.quantity = "Quantity must be more than 0.";
  else if (qty > 100000) errors.quantity = "That quantity looks too large.";

  if (!values.category) errors.category = "Choose a category.";
  if (!values.storage) errors.storage = "Choose where it is stored.";

  if (!values.expiryDate) errors.expiryDate = "Expiry date is required.";
  else if (values.purchaseDate && values.expiryDate < values.purchaseDate)
    errors.expiryDate = "Expiry can't be before the purchase date.";

  if (values.purchaseDate && values.purchaseDate > todayISO())
    errors.purchaseDate = "Purchase date can't be in the future.";

  if (values.note.length > 120) errors.note = "Note must be under 120 characters.";
  return errors;
}

/** Demo pantry so the app has data for screenshots. */
export function samplePantry() {
  const t = todayISO();
  const rows = [
    ["Tomatoes", 6, "pcs", "produce", "Fridge", 1],
    ["Spinach", 1, "bunch", "produce", "Fridge", 0],
    ["Milk", 1, "L", "dairy", "Fridge", 2],
    ["Paneer", 200, "g", "dairy", "Fridge", 3],
    ["Eggs", 6, "pcs", "dairy", "Fridge", 9],
    ["Bread", 1, "pack", "bakery", "Counter", -1],
    ["Chicken breast", 500, "g", "meat", "Freezer", 20],
    ["Basmati rice", 2, "kg", "grains", "Pantry", 180],
    ["Onions", 1, "kg", "produce", "Pantry", 12],
    ["Yogurt", 400, "g", "dairy", "Fridge", 2],
    ["Bananas", 4, "pcs", "produce", "Counter", 1],
    ["Chickpeas (canned)", 2, "pcs", "canned", "Pantry", 240],
  ];
  return rows.map(([name, quantity, unit, category, storage, days]) => ({
    id: uid() + name.length,
    name,
    quantity,
    unit,
    category,
    storage,
    purchaseDate: addDays(t, -2),
    expiryDate: addDays(t, days),
    note: "",
    createdAt: Date.now(),
  }));
}
