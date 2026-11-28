import { pinOk, unauthorized } from "@/lib/auth";

export const runtime = "nodejs";
export const maxDuration = 60;

// Gujarati speech -> text, using OpenAI transcription.
export async function POST(req: Request) {
  if (!pinOk(req)) return unauthorized();

  const key = process.env.OPENAI_API_KEY;
  if (!key) return Response.json({ error: "OPENAI_API_KEY missing" }, { status: 500 });

  const inForm = await req.formData();
  const audio = inForm.get("audio");
  if (!(audio instanceof Blob) || audio.size < 1000) {
    return Response.json({ error: "empty" }, { status: 400 });
  }

  const name = (audio as File).name || "speech.m4a";
  const form = new FormData();
  form.append("file", audio, name);
  form.append("model", process.env.TRANSCRIBE_MODEL || "gpt-4o-transcribe");
  form.append("language", "gu");
  // Context words help recognition of club vocabulary.
  form.append(
    "prompt",
    "Ladies club WhatsApp message. Words like: group activity, housie, tambola, card games, one minute games, nasta, Wednesday, badha, aavjo, mahenat, congratulations, well done, Diwali, Navratri."
  );

  const r = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });

  if (!r.ok) {
    const detail = await r.text();
    console.error("transcribe failed", r.status, detail);
    return Response.json({ error: "transcribe", detail }, { status: 502 });
  }

  const data = await r.json();
  return Response.json({ text: (data.text || "").trim() });
}
