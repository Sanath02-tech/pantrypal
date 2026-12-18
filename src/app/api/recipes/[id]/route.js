import { fetchMealDB, normalizeMeal } from "@/lib/mealdb";

// GET /api/recipes/52772 -> { meal: {...} }
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return Response.json({ error: "Invalid recipe id." }, { status: 400 });

  try {
    const data = await fetchMealDB(`/lookup.php?i=${id}`);
    if (!data.meals?.[0]) return Response.json({ error: "Recipe not found." }, { status: 404 });
    return Response.json({ meal: normalizeMeal(data.meals[0]) });
  } catch (err) {
    return Response.json({ error: `Couldn't reach the recipe service. ${err.message}` }, { status: 502 });
  }
}
