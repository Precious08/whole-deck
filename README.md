# Whole Deck

**The caption is not the post.**

A #BuildHybridAI 2026 entry (Web/Chrome). Working title.

## What it is

A slideshow post is shown as a set of 9 slide cards with its caption beside
them. The caption names only 1 of the 9 slides — exactly what happens with
real slideshow posts, where anyone who trusts the caption believes they have
seen the whole post when they have seen a ninth of it.

Whole Deck is the guard against that:

1. A **coverage map**, computed in plain deterministic code (not AI), checks
   the caption against all 9 slides and lights the result: **1 covered /
   8 missing**.
2. One button — **"Summarise the missing slides"** — sends **only the
   missing slides** through Firebase AI Logic hybrid inference, and lists
   each summary labelled by its slide, with a badge showing where inference
   actually ran.

The bundled post is a sample written for this demonstration (invented
series, disclosed in the page footer) — not a real social post.

## How the hybrid moment works

All AI inference goes through **Firebase AI Logic** (`firebase/ai` in the
official Firebase JS SDK, v13):

- The model is created with `InferenceMode.PREFER_ON_DEVICE`, so a call
  prefers the on-device model (**Gemini Nano in Chrome**) and falls back
  to the cloud Gemini model when on-device is unavailable.
- After the user's button click (the user activation the on-device API
  requires), the app calls `model.initializeDeviceModel()`. If the
  on-device model cannot be initialised on that machine, the app says so
  on screen and continues — hybrid mode falls back to the cloud.
- One `generateContent` call is made **per missing slide**, so each summary
  can carry its own honest badge: the SDK response's `inferenceSource`
  (`on_device` / `in_cloud`) is displayed when the SDK reports it. When it
  does not report a source, the badge says **"Requested: prefer on-device
  (source not reported)"** — the app never claims on-device ran when it
  does not know.
- The coverage check itself is **not** AI: `src/coverage.ts` does
  deterministic title/keyword matching in code. The count is computed,
  never claimed by a model.

If the Firebase config is missing, the page still renders, the coverage map
still works, and the AI button shows an honest **"Firebase not configured
yet"** state. No summaries are ever faked or hard-coded.

## Setup

1. Create a Firebase project at <https://console.firebase.google.com>.
2. Add a **Web app** to the project and copy its config values.
3. Enable **AI Logic** for the project (Firebase console → AI Logic) and the
   **Gemini Developer API** backend when prompted.
4. Copy `.env.example` to `.env` and fill in:

   ```
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_APP_ID=
   ```

5. **App Check:** this app is registered under App Check with the Fraud
   Defense (reCAPTCHA Enterprise) provider, and `src/firebase.ts`
   initialises App Check in code with the public site key from
   `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` (see `.env.example`). In local
   development the debug token flow is switched on automatically
   (hackathon submissions accept debug tokens): register the debug
   token the SDK prints in the browser console under App Check in the
   Firebase console.
6. On-device inference needs Chrome with Gemini Nano available; where it is
   not, every call transparently runs in the cloud and the badges say so.

## Run

```bash
npm install
npm run dev      # local development
npm run build    # type-check + production build into dist/
npm run preview  # preview the production build
npm run check    # coverage check: proves the bundled sample is 1 covered / 8 missing
```

## Layout

- `src/data.ts` — the bundled sample post (9 slides + caption).
- `src/coverage.ts` — the deterministic coverage check (pure code).
- `src/firebase.ts` — Firebase AI Logic hybrid inference, per-slide calls,
  honest inference-source badges.
- `src/main.ts` / `src/style.css` — the single page; the coverage map is
  the hero.
- `src/check-coverage.ts` — the runnable coverage check (`npm run check`).

## License

MIT — see `LICENSE`. Copyright (c) 2026 Precious Azuka.
