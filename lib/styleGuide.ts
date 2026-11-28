// ============================================================
//  STYLE GUIDE — edit this file to tune how messages come out.
//  This is the ONLY file you need to touch for tone changes.
// ============================================================

// How the message ends. Leave "" for no sign-off.
// Example: "– Hema, General Secretary 🌸"
export const SIGN_OFF = process.env.SIGN_OFF ?? "";

// Club name, used only if she mentions the club. Leave "" if not needed.
export const CLUB_NAME = process.env.CLUB_NAME ?? "Ladies Club";

// ------------------------------------------------------------
//  SAMPLE MESSAGES (paste Mummy's real messages here)
//  "dictation" = roughly what she would SAY (Gujarati, any script)
//  "message"   = the final WhatsApp message she was happy with
//  4–6 varied samples = much more consistent output.
// ------------------------------------------------------------
export const EXAMPLES: { dictation: string; message: string }[] = [
  {
    dictation:
      "Aaje group activity chhe to please badha maximum sankhya ma aavjo ane new games ane nasta no labh lyo kem ke e loko e bahu mahenat kari chhe",
    message: `Hello Sweeties 🌸

Today we have our group activity, so please do come in maximum numbers and enjoy the new games and snacks. 😊🎉

A lot of effort has been put in by everyone to organise today's activity, so please make sure to come and enjoy it with us.

Looking forward to seeing you all! ❤️`,
  },
  // ⬇️ ADD MORE SAMPLES BELOW (copy the block above) ⬇️
];

// Greetings the app can pick from when she doesn't say one.
// Add the ones she actually uses.
export const GREETING_IDEAS = [
  "Hello Sweeties 🌸",
  "Hello Ladies 🌸",
  "Dear Friends 💐",
  "Dear Members 🌼",
  "Hello Everyone 😊",
  "Good Morning Ladies ☀️",
  "Dear Team 💐 (for thank-you / well done messages)",
  "Festival-specific, e.g. 'Happy Diwali, dear friends 🪔'",
];
