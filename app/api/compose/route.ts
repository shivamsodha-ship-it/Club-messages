import { pinOk, unauthorized } from "@/lib/auth";
import { systemPrompt, newMessagePrompt, revisePrompt } from "@/lib/prompt";

export const runtime = "nodejs";
export const maxDuration = 60;

type Body = { mode: "new" | "revise"; said: string; current?: string };

export async function POST(req: Request) {
  if (!pinOk(req)) return unauthorized();

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return Response.json({ error: "ANTHROPIC_API_KEY missing" }, { status: 500 });

  const body = (await req.json()) as Body;
  const said = (body.said || "").trim();
  if (!said) return Response.json({ error: "empty" }, { status: 400 });

  const userText =
    body.mode === "revise" && body.current
      ? revisePrompt(body.current, said)
      : newMessagePrompt(said);

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
      max_tokens: 1000,
      temperature: 0.4, // low = consistent style
      system: systemPrompt(),
      messages: [{ role: "user", content: userText }],
    }),
  });

  if (!r.ok) {
    const detail = await r.text();
    console.error("compose failed", r.status, detail);
    return Response.json({ error: "compose", detail }, { status: 502 });
  }

  const data = await r.json();
  const message = (data.content || [])
    .filter((c: { type: string }) => c.type === "text")
    .map((c: { text: string }) => c.text)
    .join("")
    .trim();

  return Response.json({ message });
}

// Lets the PIN screen check a PIN without spending anything.
export async function GET(req: Request) {
  return pinOk(req) ? Response.json({ ok: true }) : unauthorized();
}
