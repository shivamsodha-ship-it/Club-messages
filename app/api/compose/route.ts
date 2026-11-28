import { pinOk, unauthorized } from "@/lib/auth";
import { fetchRetry } from "@/lib/retry";
import { systemPrompt, newMessagePrompt, revisePrompt } from "@/lib/prompt";

export const runtime = "nodejs";
export const maxDuration = 60;

type Body = { mode: "new" | "revise"; said: string; current?: string };

export async function POST(req: Request) {
  if (!pinOk(req)) return unauthorized();

  const groqKey = process.env.GROQ_API_KEY;
  const key = process.env.GEMINI_API_KEY;
  if (!groqKey && !key) return Response.json({ error: "API key missing" }, { status: 500 });

  const body = (await req.json()) as Body;
  const said = (body.said || "").trim();
  if (!said) return Response.json({ error: "empty" }, { status: 400 });

  const userText =
    body.mode === "revise" && body.current
      ? revisePrompt(body.current, said)
      : newMessagePrompt(said);

  if (groqKey) {
    const gr = await fetchRetry("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${groqKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        temperature: 0.4,
        max_tokens: 1000,
        messages: [
          { role: "system", content: systemPrompt() },
          { role: "user", content: userText },
        ],
      }),
    });
    if (!gr.ok) {
      const detail = await gr.text();
      console.error("compose failed", gr.status, detail);
      return Response.json({ error: "compose", detail }, { status: 502 });
    }
    const gd = await gr.json();
    const gm = (gd.choices?.[0]?.message?.content || "").trim();
    if (!gm) return Response.json({ error: "compose", detail: "empty" }, { status: 502 });
    return Response.json({ message: gm });
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const r = await fetchRetry(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "x-goog-api-key": key ?? "", "content-type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt() }] },
        contents: [{ role: "user", parts: [{ text: userText }] }],
        generationConfig: {
          temperature: 0.4, // low = consistent style
          maxOutputTokens: 4000,
        },
      }),
    }
  );

  if (!r.ok) {
    const detail = await r.text();
    console.error("compose failed", r.status, detail);
    return Response.json({ error: "compose", detail }, { status: 502 });
  }

  const data = await r.json();
  const message = (data.candidates?.[0]?.content?.parts || [])
    .map((p: { text?: string }) => p.text || "")
    .join("")
    .trim();
  if (!message) return Response.json({ error: "compose", detail: "empty" }, { status: 502 });

  return Response.json({ message });
}

// Lets the PIN screen check a PIN without spending anything.
export async function GET(req: Request) {
  if (!pinOk(req)) return unauthorized();
  // ?models=1 -> list Gemini models this key can use (for setup/debugging only).
  if (new URL(req.url).searchParams.get("models") && process.env.GEMINI_API_KEY) {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", {
      headers: { "x-goog-api-key": process.env.GEMINI_API_KEY },
    });
    const d = await r.json();
    return Response.json({
      models: (d.models || [])
        .filter((m: { supportedGenerationMethods?: string[] }) =>
          (m.supportedGenerationMethods || []).includes("generateContent")
        )
        .map((m: { name: string }) => m.name),
    });
  }
  return Response.json({ ok: true });
}
