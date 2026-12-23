// Performance test for the chat API. Usage:
//   node scripts/perf-test.js [baseUrl]          (default http://localhost:8080)
// Start the server first with RATE_LIMIT_PER_MINUTE=1000 so the per-IP throttle doesn't skew results.
import { writeFileSync } from "node:fs";

const base = (process.argv[2] || "http://localhost:8080").replace(/\/+$/, "");
const questions = [
  "What services do we offer to agri-business clients?",
  "Who are our clients?",
  "How can we contact the team?",
  "Tell me about Go-To-Market consulting.",
  "Do we offer staffing and training?",
  "When will drone services launch?",
  "What does the Business Maturity Assessment cover?",
  "Give the holiday list at I2V.",
  "How many leave days do employees get?",
  "How can dashboards improve field visibility?",
];

const pct = (arr, p) => {
  if (!arr.length) return null;
  const sorted = [...arr].sort((a, b) => a - b);
  return Math.round(sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)]);
};
const stats = (arr) => ({
  n: arr.length,
  p50: pct(arr, 50),
  p95: pct(arr, 95),
  max: arr.length ? Math.round(Math.max(...arr)) : null,
  mean: arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null,
});

async function newSession() {
  const response = await fetch(`${base}/api/session`, { method: "POST" });
  if (!response.ok) throw new Error(`session ${response.status}`);
  return (await response.json()).sessionId;
}

async function chat(sessionId, message) {
  const started = performance.now();
  const result = { ok: false, status: 0, ttftMs: null, totalMs: null, chars: 0, error: null };
  try {
    const response = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, message }),
    });
    result.status = response.status;
    if (!response.ok) {
      result.error = (await response.text()).slice(0, 120);
    } else {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop();
        for (const frame of frames) {
          const data = frame.split(/\r?\n/).find((l) => l.startsWith("data:"))?.slice(5).trim();
          if (!data) continue;
          const event = JSON.parse(data);
          if (event.delta) {
            if (result.ttftMs === null) result.ttftMs = performance.now() - started;
            result.chars += event.delta.length;
          }
          if (event.done) result.ok = true;
          if (event.error) result.error = event.error;
        }
      }
    }
  } catch (error) {
    result.error = String(error.message || error);
  }
  result.totalMs = performance.now() - started;
  return result;
}

function summarize(label, results, wallMs) {
  const good = results.filter((r) => r.ok);
  const errors = {};
  for (const r of results.filter((x) => !x.ok)) {
    const key = r.status === 429 || /capacity/i.test(r.error || "") ? "429/capacity" : `${r.status || "net"}:${(r.error || "").slice(0, 50)}`;
    errors[key] = (errors[key] || 0) + 1;
  }
  const summary = {
    label,
    requests: results.length,
    success: good.length,
    successRate: `${Math.round((good.length / results.length) * 100)}%`,
    errors,
    ttftMs: stats(good.map((r) => r.ttftMs).filter((v) => v !== null)),
    totalMs: stats(good.map((r) => r.totalMs)),
    avgChars: good.length ? Math.round(good.reduce((a, r) => a + r.chars, 0) / good.length) : 0,
    wallSeconds: wallMs ? +(wallMs / 1000).toFixed(1) : undefined,
  };
  console.log(JSON.stringify(summary));
  return summary;
}

const report = { base, date: new Date().toISOString(), phases: [] };

// Phase 1: one visitor, ten different questions, one new chat each (cold sessions).
{
  const results = [];
  const t0 = performance.now();
  for (const q of questions) results.push(await chat(await newSession(), q));
  report.phases.push(summarize("sequential-10 (1 visitor, new chat each)", results, performance.now() - t0));
}

// Phase 2: one chat, six follow-up turns (history growth).
{
  const results = [];
  const sessionId = await newSession();
  const t0 = performance.now();
  for (const q of questions.slice(0, 6)) results.push(await chat(sessionId, q));
  const summary = summarize("multi-turn-6 (one chat, growing history)", results, performance.now() - t0);
  summary.perTurnTotalMs = results.map((r) => Math.round(r.totalMs));
  console.log("per-turn ms:", summary.perTurnTotalMs.join(", "));
  report.phases.push(summary);
}

// Phase 3: concurrent visitors, each sends one question at the same moment.
for (const level of [5, 10, 20]) {
  const sessions = await Promise.all(Array.from({ length: level }, newSession));
  const t0 = performance.now();
  const results = await Promise.all(sessions.map((id, i) => chat(id, questions[i % questions.length])));
  report.phases.push(summarize(`concurrent-${level} (simultaneous visitors)`, results, performance.now() - t0));
  await new Promise((r) => setTimeout(r, 20_000)); // let the per-minute window recover between levels
}

writeFileSync(new URL("../perf-results.json", import.meta.url), JSON.stringify(report, null, 2));
console.log("Wrote perf-results.json");
