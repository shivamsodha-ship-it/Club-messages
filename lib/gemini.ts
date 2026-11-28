import { fetchRetry } from "./retry";

// Models tried in order; if one is busy/unavailable the next is used.
export function modelChain(envModel?: string): string[] {
  const chain = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest", "gemini-3.8-flash"];
  return envModel ? [envModel, ...chain.filter((m) => m !== envModel)] : chain;
}

export async function geminiGenerate(key: string, models: string[], payload: unknown): Promise<Response> {
  let last: Response | null = null;
  for (const m of models) {
    const r = await fetchRetry(
      `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,
      {
        method: "POST",
        headers: { "x-goog-api-key": key, "content-type": "application/json" },
        body: JSON.stringify(payload),
      },
      2
    );
    if (r.ok) return r;
    last = r;
    console.error("gemini model failed", m, r.status);
  }
  return last as Response;
}
