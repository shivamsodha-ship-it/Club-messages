// Models tried in order; if one is slow/busy/unavailable the next is used.
const TEXT_CHAIN = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest", "gemini-3.8-flash"];
const AUDIO_CHAIN = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.5-flash", "gemini-flash-latest"];

export function modelChain(envModel?: string, kind: "text" | "audio" = "text"): string[] {
  const chain = kind === "audio" ? AUDIO_CHAIN : TEXT_CHAIN;
  return envModel ? [envModel, ...chain.filter((m) => m !== envModel)] : chain;
}

// Each model gets PER_TRY_MS; the whole call stays under Vercel's 60s limit.
const PER_TRY_MS = 17000;
const TOTAL_MS = 52000;

export async function geminiGenerate(key: string, models: string[], payload: unknown): Promise<Response> {
  const start = Date.now();
  let last: Response | null = null;
  for (const m of models) {
    const left = TOTAL_MS - (Date.now() - start);
    if (left < 4000) break;
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,
        {
          method: "POST",
          headers: { "x-goog-api-key": key, "content-type": "application/json" },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(Math.min(PER_TRY_MS, left)),
        }
      );
      if (r.ok) return r;
      last = r;
      console.error("gemini model failed", m, r.status);
    } catch (e) {
      console.error("gemini model timeout/error", m, String(e));
    }
  }
  return (
    last ??
    new Response(JSON.stringify({ error: { message: "all models slow or unavailable" } }), { status: 503 })
  );
}
