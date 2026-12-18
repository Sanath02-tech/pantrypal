const BASE = "https://www.themealdb.com/api/json/v1/1";

/** Small wrapper around TheMealDB's free public REST API. */
export async function fetchMealDB(path) {
  const res = await fetch(`${BASE}${path}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Recipe service responded with ${res.status}`);
  return res.json();
}

/** TheMealDB returns ingredients as strIngredient1..20 / strMeasure1..20. Turn them into an array. */
export function normalizeMeal(m) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = m[`strIngredient${i}`]?.trim();
    if (name) ingredients.push({ name, measure: m[`strMeasure${i}`]?.trim() || "" });
  }
  return {
    id: m.idMeal,
    name: m.strMeal,
    category: m.strCategory,
    area: m.strArea,
    image: m.strMealThumb,
    instructions: m.strInstructions || "",
    youtube: m.strYoutube || "",
    ingredients,
  };
}
