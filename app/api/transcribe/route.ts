import { pinOk, unauthorized } from "@/lib/auth";

export const runtime = "nodejs";
export const maxDuration = 60;

// Gujarati speech -> text, using Google Gemini (free tier available).
export async function POST(req: Request) {
  if (!pinOk(req)) return unauthorized();

  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });

  const inForm = await req.formData();
  const audio = inForm.get("audio");
  if (!(audio instanceof Blob) || audio.size < 1000) {
    return Response.json({ error: "empty" }, { status: 400 });
  }

  const mime = (audio.type || "audio/mp4").split(";")[0];
  const b64 = Buffer.from(await audio.arrayBuffer()).toString("base64");

  const instruction =
    "Transcribe this audio exactly as spoken. The speaker talks in Gujarati (sometimes mixed with English words or numbers). " +
    "Write Gujarati in Gujarati script and English words in English. Context: ladies club WhatsApp message; words like group activity, housie, tambola, card games, one minute games, nasta, Wednesday, congratulations, well done, Diwali, Navratri. " +
    "Output ONLY the transcript, nothing else. If there is no speech, output nothing.";

  const model = process.env.TRANSCRIBE_MODEL || process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "x-goog-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({
        contents: [
          { parts: [{ text: instruction }, { inline_data: { mime_type: mime, data: b64 } }] },
        ],
        generationConfig: { temperature: 0, maxOutputTokens: 2000, thinkingConfig: { thinkingBudget: 0 } },
      }),
    }
  );

  if (!r.ok) {
    const detail = await r.text();
    console.error("transcribe failed", r.status, detail);
    return Response.json({ error: "transcribe", detail }, { status: 502 });
  }

  const data = await r.json();
  const text = (data.candidates?.[0]?.content?.parts || [])
    .map((p: { text?: string }) => p.text || "")
    .join("")
    .trim();
  return Response.json({ text });
}
