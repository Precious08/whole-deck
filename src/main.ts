import "./style.css";
import { samplePost } from "./data";
import { computeCoverage } from "./coverage";
import {
  isFirebaseConfigured,
  missingConfigKeys,
  summariseMissingSlides,
  type SlideSummary,
} from "./firebase";

const { covered, missing } = computeCoverage(samplePost.caption, samplePost.slides);
const coveredNumbers = new Set(covered.map((s) => s.number));

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("#app element missing");

app.innerHTML = `
  <main class="page">
    <header class="page-header">
      <h1>Whole Deck</h1>
      <p class="tagline">The caption is not the post. This page checks, in plain code, what a slideshow caption actually covered — then asks AI to summarise only what it missed.</p>
    </header>

    <section class="caption-card" aria-label="Post caption">
      <p class="caption-author">${samplePost.author}</p>
      <p class="caption-text">${samplePost.caption}</p>
    </section>

    <section class="coverage" aria-label="Coverage map">
      <p class="coverage-count"><strong>${covered.length} covered</strong> / ${missing.length} missing</p>
      <div class="grid">
        ${samplePost.slides
          .map((slide) => {
            const isCovered = coveredNumbers.has(slide.number);
            return `
              <article class="tile ${isCovered ? "tile-covered" : "tile-missing"}">
                <p class="tile-number">Slide ${slide.number}</p>
                <h2 class="tile-title">${slide.title}</h2>
                <p class="tile-hook">${slide.hook}</p>
                <p class="tile-status">${isCovered ? "✓ Covered by the caption" : "MISSING — not in the caption"}</p>
              </article>`;
          })
          .join("")}
      </div>
    </section>

    <section class="action" aria-label="Summarise the missing slides">
      ${
        isFirebaseConfigured
          ? `<button id="summarise-btn" class="primary-btn" type="button">Summarise the missing slides (${missing.length})</button>
             <p class="action-note">Runs through Firebase AI Logic hybrid inference — on-device (Gemini Nano in Chrome) when available, cloud fallback otherwise. Only the ${missing.length} missing slides are sent, never the covered one.</p>`
          : `<button class="primary-btn" type="button" disabled>Summarise the missing slides (${missing.length})</button>
             <p class="action-note action-note-warn">Firebase not configured yet — add ${missingConfigKeys.join(", ")} to a <code>.env</code> file (see README) to enable AI summaries. Nothing here is faked in the meantime: the coverage map above is computed in code and works without any model.</p>`
      }
      <p id="status" class="status" role="status" aria-live="polite"></p>
      <div id="summaries"></div>
    </section>
  </main>
`;

const button = document.querySelector<HTMLButtonElement>("#summarise-btn");
const status = document.querySelector<HTMLParagraphElement>("#status");
const summariesEl = document.querySelector<HTMLDivElement>("#summaries");

button?.addEventListener("click", async () => {
  if (!status || !summariesEl) return;
  button.disabled = true;
  status.textContent = "Working — summarising the missing slides only…";
  summariesEl.innerHTML = "";

  try {
    const { summaries, deviceInitNote } = await summariseMissingSlides(missing, (done, total) => {
      status.textContent = `Working — summarised ${done} of ${total} missing slides…`;
    });

    status.textContent = deviceInitNote ?? "Done. Every missing slide now has a summary.";
    summariesEl.innerHTML = `
      <h2 class="summaries-heading">The missing slides, summarised</h2>
      <ul class="summary-list">
        ${summaries.map((item: SlideSummary) => `
          <li class="summary-item">
            <p class="summary-title">Slide ${item.slide.number} — ${item.slide.title}
              <span class="badge ${item.sourceReported ? "" : "badge-requested"}">${item.sourceLabel}</span>
            </p>
            <p class="summary-text">${escapeHtml(item.summary)}</p>
          </li>`).join("")}
      </ul>`;
  } catch (err) {
    status.textContent =
      err instanceof Error
        ? `Something went wrong: ${err.message}`
        : "Something went wrong while summarising. No summaries were produced.";
  } finally {
    button.disabled = false;
  }
});

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
