import { initializeApp, type FirebaseApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
  type GenerativeModel,
} from "firebase/ai";
import type { Slide } from "./data";

/*
 * App Check: this web app is registered in the Firebase console under
 * App Check with the Fraud Defense (reCAPTCHA Enterprise) provider.
 * The site key is a PUBLIC identifier — it is meant to ship inside the
 * app where any browser can see it; it is not a secret.
 * Set it as VITE_RECAPTCHA_ENTERPRISE_SITE_KEY (see .env.example).
 * In local development (import.meta.env.DEV) the App Check debug token
 * flow is switched on instead: the SDK prints a debug token in the
 * browser console, which can be registered under App Check in the
 * console (hackathon submissions accept debug tokens). If no site key
 * is configured, App Check is skipped so the page still renders — AI
 * calls then depend on console enforcement settings.
 */
const appCheckSiteKey = import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY as
  | string
  | undefined;

let cachedApp: FirebaseApp | null = null;

function getApp(): FirebaseApp {
  if (cachedApp) return cachedApp;
  cachedApp = initializeApp(firebaseConfig);
  if (appCheckSiteKey) {
    if (import.meta.env.DEV) {
      (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN =
        true;
    }
    initializeAppCheck(cachedApp, {
      provider: new ReCaptchaEnterpriseProvider(appCheckSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
  }
  return cachedApp;
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const missingConfigKeys: string[] = (
  [
    ["VITE_FIREBASE_API_KEY", firebaseConfig.apiKey],
    ["VITE_FIREBASE_AUTH_DOMAIN", firebaseConfig.authDomain],
    ["VITE_FIREBASE_PROJECT_ID", firebaseConfig.projectId],
    ["VITE_FIREBASE_APP_ID", firebaseConfig.appId],
  ] as const
)
  .filter(([, value]) => !value)
  .map(([key]) => key);

export const isFirebaseConfigured = missingConfigKeys.length === 0;

export interface SlideSummary {
  slide: Slide;
  summary: string;
  /** Honest label for where inference ran — see sourceLabelFor(). */
  sourceLabel: string;
  /** True only when the SDK actually reported the source. */
  sourceReported: boolean;
}

function sourceLabelFor(inferenceSource: string | undefined): { label: string; reported: boolean } {
  if (inferenceSource === "on_device") return { label: "On-device", reported: true };
  if (inferenceSource === "in_cloud") return { label: "Cloud", reported: true };
  // The SDK did not report a source. Say what was requested, never claim
  // on-device ran when we do not know.
  return { label: "Requested: prefer on-device (source not reported)", reported: false };
}

let cachedModel: GenerativeModel | null = null;

function getModel(): GenerativeModel {
  if (cachedModel) return cachedModel;
  const app: FirebaseApp = getApp();
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  // Hybrid inference: prefer the on-device model (Gemini Nano in Chrome),
  // fall back to the cloud model when on-device is unavailable.
  cachedModel = getGenerativeModel(ai, {
    mode: InferenceMode.PREFER_ON_DEVICE,
  });
  return cachedModel;
}

/**
 * Summarise ONLY the missing slides, one Firebase AI Logic call per slide,
 * so each summary carries the inference source that call actually reported.
 */
export async function summariseMissingSlides(
  missing: Slide[],
  onProgress?: (done: number, total: number) => void,
): Promise<{ summaries: SlideSummary[]; deviceInitNote: string | null }> {
  if (!isFirebaseConfigured) {
    throw new Error(
      `Firebase is not configured yet (missing: ${missingConfigKeys.join(", ")}). ` +
        "Copy .env.example to .env and fill in your Firebase web app config.",
    );
  }

  const model = getModel();

  // The on-device model may need a download; the SDK requires this call to
  // happen after a user interaction (our button click is that interaction).
  // If on-device is unavailable this throws — hybrid mode then falls back
  // to the cloud, so we note it and continue rather than failing the run.
  let deviceInitNote: string | null = null;
  try {
    await model.initializeDeviceModel();
  } catch {
    deviceInitNote =
      "On-device model could not be initialised on this machine, so calls may run in the cloud. Each summary below shows the source the SDK reported.";
  }

  const summaries: SlideSummary[] = [];
  for (const slide of missing) {
    const prompt =
      `Summarise the following slide from a slideshow post in at most 2 short sentences. ` +
      `Use only facts stated in the text. Do not add anything.\n\n` +
      `Slide ${slide.number}: ${slide.title}\n${slide.body}`;
    const result = await model.generateContent(prompt);
    const { label, reported } = sourceLabelFor(result.response.inferenceSource);
    summaries.push({
      slide,
      summary: result.response.text().trim(),
      sourceLabel: label,
      sourceReported: reported,
    });
    onProgress?.(summaries.length, missing.length);
  }

  return { summaries, deviceInitNote };
}
