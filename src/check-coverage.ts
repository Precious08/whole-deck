import { samplePost } from "./data";
import { computeCoverage } from "./coverage";

const { covered, missing } = computeCoverage(samplePost.caption, samplePost.slides);

console.log(`Slides total: ${samplePost.slides.length}`);
console.log(`Covered (${covered.length}): ${covered.map((s) => `#${s.number} ${s.title}`).join(", ") || "none"}`);
console.log(`Missing (${missing.length}): ${missing.map((s) => `#${s.number} ${s.title}`).join(", ") || "none"}`);

if (covered.length === 1 && missing.length === 8 && covered[0]?.number === 1) {
  console.log("PASS: exactly 1 covered / 8 missing, and the covered slide is slide 1.");
} else {
  console.error("FAIL: expected exactly 1 covered (slide 1) / 8 missing.");
  process.exit(1);
}
