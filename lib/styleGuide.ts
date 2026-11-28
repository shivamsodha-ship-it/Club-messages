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
  // NOTE: the three samples below are her REAL messages. The "dictation" lines are
  // reconstructed (what she would plausibly say) until her real dictations are known.
  {
    dictation:
      "Good morning sweeties. Movie show 5:30 vage chhe ane aapne 4 vagye Jamnagar java nikliye chhie. Badha Kamal Udyan ma 3:45 sudhi pahonchi jajo, moda na padta. Pachha aavta bus seedhi colony ma 10 vagye aavshe.",
    message: `Hello Sweeties.
Good morning.

Movie show is at 5:30 PM and we will leave for Jamnagar at 4:00 PM. All are requested to assemble at Kamal Udyan by 3:45 PM without any delay.

On return, bus will directly come to Colony by 10 PM.`,
  },
  {
    dictation:
      "Hello sweeties good morning. Jamnagar ma 28.11.26 ni sanje 6 thi 9 Ramayan movie show plan karyo chhe. Je interested hoy te aaje 1 vagya sudhi mane athva Mrs. Ekta Vyas ne naam lakhavjo, jethi ticket ane bija arrangement thai shake.",
    message: `Hello Sweeties. Good morning.

We are planning a Ramayan movie show at Jamnagar on 28.11.26 in the evening, 6-9 PM show.

Those who are interested, please register your name with me or Mrs. Ekta Vyas by 1 PM today, so that we can make arrangements for tickets and other things.`,
  },
  {
    dictation:
      "Good morning sweeties. Aaje 4 vagye one minute club chhe sathe yummy nasta pan chhe, to badha maximum sankhya ma aavjo ane saathe maja karjo.",
    message: `Good morning sweeties !! ♥️

Today we have our One Minute Club at 4.00 PM along with some yummy snacks, so we request everyone to join in maximum numbers and enjoy together.`,
  },
  // ⬇️ ADD MORE SAMPLES BELOW (copy the block above) ⬇️
];

// Greetings the app can pick from when she doesn't say one.
// Add the ones she actually uses.
export const GREETING_IDEAS = [
  "Hello Sweeties 🌸",
  "Hello Sweeties. Good morning. (her own style for notices)",
  "Good morning sweeties !! ♥️",
  "Hello Ladies 🌸",
  "Dear Friends 💐",
  "Dear Members 🌼",
  "Hello Everyone 😊",
  "Good Morning Ladies ☀️",
  "Dear Team 💐 (for thank-you / well done messages)",
  "Festival-specific, e.g. 'Happy Diwali, dear friends 🪔'",
];

// One of these is picked at random for each NEW message (so it isn't always the same).
// Add the greetings she really uses. If she says a greeting aloud, that always wins.
export const GREETING_POOL = [
  "Hello Sweeties 🌸",
  "Hello Sweeties.\nGood morning.",
  "Good morning sweeties !! ♥️",
  "Hello Ladies 🌸",
  "Dear Friends 💐",
  "Dear Members 🌼",
  "Hello Everyone 😊",
  "Good Morning Ladies ☀️",
];
