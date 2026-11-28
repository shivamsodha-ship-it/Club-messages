import { pinOk, unauthorized } from "@/lib/auth";
import { systemPrompt, newMessagePrompt, revisePrompt } from "@/lib/prompt";

export const runtime = "nodejs";
export const maxDuration = 60;

type Body = { mode: "new" | "revise"; said: string; current?: string };

export async function POST(req: Request) {
  if (!pinOk(req)) return unauthorized();

  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });

  const body = (await req.json()) as Body;
  const said = (body.said || "").trim();
  if (!said) return Response.json({ error: "empty" }, { status: 400 });

  const userText =
    body.mode === "revise" && body.current
      ? revisePrompt(body.current, said)
      : newMessagePrompt(said);

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "x-goog-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt() }] },
        contents: [{ role: "user", parts: [{ text: userText }] }],
        generationConfig: {
          temperature: 0.4, // low = consistent style
          maxOutputTokens: 1000,
          thinkingConfig: { thinkingBudget: 0 },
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
  return pinOk(req) ? Response.json({ ok: true }) : unauthorized();
}
