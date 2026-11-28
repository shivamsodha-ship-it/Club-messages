"use client";

import { useEffect, useRef, useState } from "react";

type Stage = "idle" | "recording" | "working" | "ready";
type Saved = { message: string; at: number };

const MAX_SECONDS = 120;

export default function Home() {
  const [pin, setPin] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  const [stage, setStage] = useState<Stage>("idle");
  const [revising, setRevising] = useState(false); // recording a change?
  const [message, setMessage] = useState("");
  const [heard, setHeard] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<Saved[]>([]);

  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const msgBox = useRef<HTMLTextAreaElement | null>(null);

  // grow the message box to fit the whole message
  useEffect(() => {
    const el = msgBox.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = el.scrollHeight + "px";
    }
  }, [message, stage]);

  // ---------- load saved PIN + history ----------
  useEffect(() => {
    try {
      setPin(localStorage.getItem("pin") || "");
      setHistory(JSON.parse(localStorage.getItem("history") || "[]"));
    } catch {
      setPin("");
    }
  }, []);

  const flash = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 2200);
  };

  // ---------- PIN ----------
  async function checkPin() {
    const r = await fetch("/api/compose", { headers: { "x-app-pin": pinInput } });
    if (r.ok) {
      try { localStorage.setItem("pin", pinInput); } catch {}
      setPin(pinInput);
      setPinError(false);
    } else setPinError(true);
  }

  // ---------- recording ----------
  async function startRecording(isRevise: boolean) {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";
      const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks.current, { type: rec.mimeType || type });
        handleAudio(blob, isRevise);
      };
      rec.start();
      recorder.current = rec;
      setRevising(isRevise);
      setStage("recording");
      setSeconds(0);
      timer.current = setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= MAX_SECONDS) stopRecording();
          return s + 1;
        });
      }, 1000);
    } catch {
      setError("માઇક ચાલુ ન થયું. Settings માં Microphone ની મંજૂરી આપો. (Please allow the microphone)");
    }
  }

  function stopRecording() {
    if (timer.current) clearInterval(timer.current);
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
  }

  async function handleAudio(blob: Blob, isRevise: boolean) {
    setStage("working");
    try {
      const ext = blob.type.includes("webm") ? "webm" : "m4a";
      const fd = new FormData();
      fd.append("audio", blob, `speech.${ext}`);
      const r = await fetch("/api/transcribe", {
        method: "POST",
        headers: { "x-app-pin": pin || "" },
        body: fd,
      });
      if (r.status === 401) return logout();
      const d = await r.json();
      if (!r.ok || !d.text) throw new Error();
      await compose(d.text, isRevise);
    } catch {
      fail();
    }
  }

  // ---------- writing the message ----------
  async function compose(said: string, isRevise: boolean) {
    setStage("working");
    setHeard(said);
    try {
      const r = await fetch("/api/compose", {
        method: "POST",
        headers: { "content-type": "application/json", "x-app-pin": pin || "" },
        body: JSON.stringify({
          mode: isRevise ? "revise" : "new",
          said,
          current: isRevise ? message : undefined,
        }),
      });
      if (r.status === 401) return logout();
      const d = await r.json();
      if (!r.ok || !d.message) throw new Error();
      setMessage(d.message);
      setStage("ready");
      saveToHistory(d.message);
    } catch {
      fail();
    }
  }

  function fail() {
    setError("કંઈક ગડબડ થઈ. ફરી બોલો. (Something went wrong. Please speak again.)");
    setStage(message ? "ready" : "idle");
  }

  function logout() {
    try { localStorage.removeItem("pin"); } catch {}
    setPin("");
    setStage("idle");
  }

  // ---------- history ----------
  function saveToHistory(m: string) {
    setHistory((h) => {
      const next = [{ message: m, at: Date.now() }, ...h.filter((x) => x.message !== m)].slice(0, 30);
      try { localStorage.setItem("history", JSON.stringify(next)); } catch {}
      return next;
    });
  }

  // ---------- actions ----------
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      flash("કૉપી થઈ ગયું ✅ (Copied)");
    } catch {
      flash("કૉપી ન થયું (Could not copy)");
    }
  }

  function sendWhatsApp() {
    window.location.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  function startOver() {
    setMessage("");
    setHeard("");
    setError("");
    setTyped("");
    setTyping(false);
    setStage("idle");
  }

  // ================= SCREENS =================
  if (pin === null) return <main className="wrap" />;

  if (!pin) {
    return (
      <main className="wrap center">
        <h1 className="title">ક્લબ સંદેશ<small>Club Message</small></h1>
        <p className="big">PIN નાખો<small>Enter PIN</small></p>
        <input
          className="pin"
          inputMode="numeric"
          type="password"
          value={pinInput}
          onChange={(e) => setPinInput(e.target.value)}
        />
        {pinError && <p className="err">ખોટો PIN (Wrong PIN)</p>}
        <button className="btn primary" onClick={checkPin}>
          આગળ<small>Continue</small>
        </button>
      </main>
    );
  }

  if (showHistory) {
    return (
      <main className="wrap">
        <header className="bar">
          <button className="link" onClick={() => setShowHistory(false)}>← પાછા (Back)</button>
          <h2>જૂના મેસેજ<small>Old messages</small></h2>
        </header>
        {history.length === 0 && <p className="hint">હજુ કોઈ મેસેજ નથી (No messages yet)</p>}
        {history.map((h) => (
          <button
            key={h.at}
            className="card pick"
            onClick={() => {
              setMessage(h.message);
              setHeard("");
              setStage("ready");
              setShowHistory(false);
            }}
          >
            <span className="date">{new Date(h.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
            {h.message.slice(0, 140)}
            {h.message.length > 140 ? "…" : ""}
          </button>
        ))}
      </main>
    );
  }

  return (
    <main className="wrap">
      <header className="bar">
        <h1 className="title small">ક્લબ સંદેશ<small>Club Message</small></h1>
        <button className="link" onClick={() => setShowHistory(true)}>🕘 જૂના<small>Old</small></button>
      </header>

      {error && <p className="err">{error}</p>}

      {/* ----- message card ----- */}
      {stage === "ready" || (stage !== "idle" && message) ? (
        <section className="card">
          <textarea
            ref={msgBox}
            className="msg"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          {heard && (
            <details className="heard">
              <summary>જે સાંભળ્યું (What I heard)</summary>
              {heard}
            </details>
          )}
        </section>
      ) : null}

      {/* ----- status ----- */}
      {stage === "idle" && !typing && (
        <div className="center grow">
          <p className="big">🎤 નીચે બટન દબાવો અને બોલો<small>Tap the button and speak</small></p>
          <p className="hint">ઉદા: "આજે ગ્રુપ એક્ટિવિટી છે, બધા આવજો…"</p>
        </div>
      )}
      {stage === "recording" && (
        <div className="center grow">
          <div className="pulse" />
          <p className="big">
            {revising ? "શું બદલવું છે તે બોલો…" : "સાંભળું છું…"}
            <small>{revising ? "Say what to change…" : "Listening…"} {seconds}s</small>
          </p>
        </div>
      )}
      {stage === "working" && (
        <div className="center grow">
          <div className="spinner" />
          <p className="big">મેસેજ બને છે…<small>Making your message…</small></p>
        </div>
      )}

      {/* ----- typing fallback ----- */}
      {stage === "idle" && typing && (
        <section className="card">
          <textarea
            className="msg"
            rows={6}
            placeholder="અહીં લખો… (Type here, Gujarati or English)"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
          <button className="btn primary" disabled={!typed.trim()} onClick={() => compose(typed, false)}>
            મેસેજ બનાવો<small>Make message</small>
          </button>
        </section>
      )}

      {/* ----- bottom buttons ----- */}
      <footer className="actions">
        {stage === "recording" && (
          <button className="btn stop" onClick={stopRecording}>
            ✋ બસ, થઈ ગયું<small>Done speaking</small>
          </button>
        )}

        {stage === "idle" && (
          <>
            <button className="btn mic" onClick={() => startRecording(false)}>
              🎤 બોલો<small>Speak</small>
            </button>
            <button className="link" onClick={() => setTyping((t) => !t)}>
              {typing ? "🎤 બોલીને બનાવો (Speak instead)" : "⌨️ લખીને બનાવો (Type instead)"}
            </button>
          </>
        )}

        {stage === "ready" && (
          <>
            <button className="btn whatsapp" onClick={sendWhatsApp}>
              📤 WhatsApp પર મોકલો<small>Send on WhatsApp</small>
            </button>
            <div className="row">
              <button className="btn secondary" onClick={() => startRecording(true)}>
                ✏️ બદલો<small>Change</small>
              </button>
              <button className="btn secondary" onClick={copy}>
                📋 કૉપી<small>Copy</small>
              </button>
            </div>
            <button className="link" onClick={startOver}>
              ➕ નવો મેસેજ (New message)
            </button>
          </>
        )}
      </footer>

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
