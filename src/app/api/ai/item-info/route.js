import { askGeminiJSON } from "@/lib/gemini";
import { CATEGORIES, STORAGE_PLACES, UNITS } from "@/lib/constants";

/**
 * POST /api/ai/item-info   Body: { name, storage }
 * AI-assisted form filling: guesses category, best storage, unit and typical shelf life.
 */
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 40);
  if (name.length < 2) return Response.json({ error: "Item name is required." }, { status: 400 });

  const prompt = `A user is adding "${name}" (bought fresh today) to their kitchen inventory. They plan to store it in: ${
    STORAGE_PLACES.includes(body.storage) ? body.storage : "unknown"
  }.
Return JSON only:
{"category": one of ${JSON.stringify(CATEGORIES.map((c) => c.id))},
 "storage": the best place, one of ${JSON.stringify(STORAGE_PLACES)},
 "unit": the most natural unit, one of ${JSON.stringify(UNITS)},
 "shelfLifeDays": typical number of days it stays good in that best storage place (integer),
 "tip": one short storage tip (max 20 words) to make it last longer}`;

  try {
    const data = await askGeminiJSON(prompt);
    return Response.json({
      category: data.category,
      storage: data.storage,
      unit: data.unit,
      shelfLifeDays: Math.max(0, Math.min(3650, Math.round(Number(data.shelfLifeDays) || 0))),
      tip: String(data.tip || ""),
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: err.status || 500 });
  }
}
