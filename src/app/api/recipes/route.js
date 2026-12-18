import { fetchMealDB } from "@/lib/mealdb";

// GET /api/recipes?ingredient=chicken  -> { meals: [{ idMeal, strMeal, strMealThumb }] }
export async function GET(request) {
  const ingredient = request.nextUrl.searchParams.get("ingredient")?.trim();
  if (!ingredient) return Response.json({ error: "Query parameter 'ingredient' is required." }, { status: 400 });

  try {
    // TheMealDB expects snake_case ingredient names, e.g. "chicken_breast".
    const term = encodeURIComponent(ingredient.toLowerCase().replace(/\s+/g, "_"));
    let data = await fetchMealDB(`/filter.php?i=${term}`);
    // Fall back to a name search if no recipe lists it as a main ingredient.
    if (!data.meals) data = await fetchMealDB(`/search.php?s=${encodeURIComponent(ingredient)}`);
    const meals = (data.meals || []).map(({ idMeal, strMeal, strMealThumb }) => ({ idMeal, strMeal, strMealThumb }));
    return Response.json({ meals });
  } catch (err) {
    return Response.json({ error: `Couldn't reach the recipe service. ${err.message}` }, { status: 502 });
  }
}
