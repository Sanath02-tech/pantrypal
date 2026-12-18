import "server-only";

const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * Calls Google Gemini and returns parsed JSON.
 * The API key is read from an environment variable on the server, so it never reaches the browser.
 */
export async function askGeminiJSON(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error("GEMINI_API_KEY is not set. Add it to .env.local (or your hosting env vars).");
    err.status = 500;
    throw err;
  }
  // Try the configured model first, then fall back to a lighter model when Gemini is overloaded (503) or rate-limited (429).
  const models = [...new Set([process.env.GEMINI_MODEL || "gemini-flash-latest", "gemini-flash-lite-latest"])];

  let res;
  let data = {};
  for (const model of models) {
    res = await fetch(`${API_BASE}/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
      }),
    });
    data = await res.json().catch(() => ({}));
    if (res.ok || (res.status !== 503 && res.status !== 429)) break;
  }

  if (!res.ok) {
    const err = new Error(data?.error?.message || `Gemini request failed (${res.status})`);
    err.status = res.status === 429 ? 429 : 502;
    throw err;
  }

  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") ?? "";
  try {
    return JSON.parse(text.replace(/^```json\s*|```$/g, "").trim());
  } catch {
    const err = new Error("The AI returned an unexpected response. Please try again.");
    err.status = 502;
    throw err;
  }
}
