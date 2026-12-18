import { askGeminiJSON } from "@/lib/gemini";

/**
 * POST /api/ai/recipes
 * Body: { ingredients: [{ name, quantity, daysLeft }], diet, maxTime, servings, cuisine, extra }
 * Returns 3 recipes that prioritise the ingredients closest to expiry.
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const ingredients = Array.isArray(body.ingredients) ? body.ingredients.slice(0, 30) : [];
  if (ingredients.length === 0) return Response.json({ error: "Select at least one ingredient." }, { status: 400 });

  const list = ingredients
    .map((i) => {
      const d = Number(i.daysLeft);
      const when = d < 0 ? `EXPIRED ${-d} day(s) ago` : d === 0 ? "expires TODAY" : `expires in ${d} day(s)`;
      return `- ${String(i.name).slice(0, 40)} (${String(i.quantity).slice(0, 20)}, ${when})`;
    })
    .join("\n");

  const prompt = `You are a home-cooking assistant whose goal is reducing food waste.
The user has these ingredients:
${list}

Preferences:
- Diet: ${String(body.diet || "Any").slice(0, 30)}
- Preferred cuisine: ${String(body.cuisine || "Any").slice(0, 30)}
- Max total cooking time: ${Number(body.maxTime) || 30} minutes
- Servings: ${Number(body.servings) || 2}
- Extra request: ${String(body.extra || "none").slice(0, 120)}

Suggest exactly 3 different, realistic recipes. Rules:
1. Use as many of the listed ingredients as sensible, prioritising those expiring soonest.
2. Assume basic staples are available (salt, oil, water, common spices). List anything else needed in missingItems (max 4).
3. Strictly follow the diet.
4. For items marked EXPIRED, only use them if typically safe after a short time (e.g. hard veg, bread for toast); mention a safety check in wasteTip.
5. wasteTip: one practical tip to use up or store leftovers from this recipe.

Respond ONLY with JSON in this shape:
{"recipes":[{"title":string,"description":string (1 sentence),"timeMinutes":number,"difficulty":"Easy"|"Medium"|"Hard","usesItems":string[] (names from the user's list),"missingItems":string[],"steps":string[] (4-8 short steps),"wasteTip":string}]}`;

  try {
    const data = await askGeminiJSON(prompt);
    const list = Array.isArray(data) ? data : data.recipes || [];
    const recipes = list.slice(0, 3).map((r) => ({
      title: String(r.title || "Untitled recipe"),
      description: String(r.description || ""),
      timeMinutes: Number(r.timeMinutes) || null,
      difficulty: r.difficulty || "Easy",
      usesItems: Array.isArray(r.usesItems) ? r.usesItems.map(String) : [],
      missingItems: Array.isArray(r.missingItems) ? r.missingItems.map(String) : [],
      steps: Array.isArray(r.steps) ? r.steps.map(String) : [],
      wasteTip: String(r.wasteTip || ""),
    }));
    if (recipes.length === 0) throw Object.assign(new Error("The AI didn't return any recipes. Try again."), { status: 502 });
    return Response.json({ recipes });
  } catch (err) {
    return Response.json({ error: err.message }, { status: err.status || 500 });
  }
}
