# Club Message (ક્લબ સંદેશ)

She speaks in Gujarati and gets a ready-to-send English WhatsApp message back. She can change it by speaking again, then sends it with one tap.

## How it works
1. **🎤 બોલો (Speak):** the phone records her voice. `/api/transcribe` turns it into text using Google Gemini (free tier), told the audio is Gujarati.
2. Claude writes the message using `lib/styleGuide.ts` and `lib/prompt.ts` (`/api/compose`).
3. **✏️ બદલો (Change):** she says what to change, e.g. "time 4 vagye lakho". Only that part of the message changes.
4. **📤 WhatsApp પર મોકલો (Send on WhatsApp):** opens WhatsApp with the message filled in, and she picks the group.
5. The last 30 messages are saved on her phone under **🕘 જૂના (Old)**.

## Deploy (about 10 minutes)
1. Push this folder to a new GitHub repo.
2. On vercel.com, choose **Add New → Project**, import the repo and deploy.
3. Under **Project → Settings → Environment Variables**, add:

| Name | Value |
|---|---|
| `GROQ_API_KEY` | free, no card: console.groq.com/keys (used first if set) |
| `GEMINI_API_KEY` | alternative: aistudio.google.com/apikey |
| `APP_PIN` | a 4-digit PIN for Mummy, e.g. `2580` |
| `SIGN_OFF` | *(optional)* e.g. `– Hema, General Secretary 🌸` |
| `CLAUDE_MODEL` | *(optional)* defaults to `claude-sonnet-5-5`; use `claude-haiku-5-5` for a cheaper option |
| `TRANSCRIBE_MODEL` | *(optional)* defaults to `gpt-4o-transcribe` |

4. Redeploy so the new settings take effect.

## Put it on her iPhone
1. Open the Vercel link in **Safari**. It has to be Safari, not Chrome.
2. Tap Share, then **Add to Home Screen**, then Add. The icon is pink with a speech bubble.
3. Open the app and enter the PIN once. The app remembers it after that.
4. When the app first asks to use the microphone, tap **Allow**.

## Tuning the style
Edit **`lib/styleGuide.ts`** only:
- `EXAMPLES`: paste her real messages here. Each entry is what she would say plus the final message. 4–6 varied samples give the most consistent results.
- `GREETING_IDEAS`: greetings she actually uses.
- Push to GitHub and Vercel redeploys automatically.

## Cost
Each message is one short transcription plus one Claude call, which costs well under a cent. A few messages a week comes to a few cents a month.
