export const CATEGORIES = [
  { id: "produce", label: "Fruits & Veg", icon: "🥦" },
  { id: "dairy", label: "Dairy & Eggs", icon: "🥛" },
  { id: "meat", label: "Meat & Fish", icon: "🍗" },
  { id: "grains", label: "Grains & Pulses", icon: "🌾" },
  { id: "bakery", label: "Bakery", icon: "🍞" },
  { id: "frozen", label: "Frozen", icon: "🧊" },
  { id: "canned", label: "Canned & Jars", icon: "🥫" },
  { id: "spices", label: "Spices & Sauces", icon: "🌶️" },
  { id: "beverages", label: "Beverages", icon: "🧃" },
  { id: "other", label: "Other", icon: "📦" },
];

export const STORAGE_PLACES = ["Fridge", "Freezer", "Pantry", "Counter"];

export const UNITS = ["pcs", "g", "kg", "ml", "L", "pack", "dozen", "bunch"];

export const DIETS = ["Any", "Vegetarian", "Vegan", "Eggetarian", "Non-vegetarian", "Gluten-free", "Jain"];

export const NAV_LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/pantry", label: "My Pantry" },
  { href: "/ai-chef", label: "AI Chef" },
  { href: "/recipes", label: "Recipes" },
  { href: "/saved", label: "Saved" },
  { href: "/settings", label: "Settings" },
];

/** Items expiring within this many days are flagged as "expiring soon". */
export const SOON_DAYS = 3;

export function getCategory(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}
