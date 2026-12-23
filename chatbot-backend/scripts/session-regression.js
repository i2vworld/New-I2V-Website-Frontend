const apiBase = (process.env.CHAT_API_BASE || "http://localhost:8080").replace(/\/+$/, "");

async function createSession() {
  const response = await fetch(`${apiBase}/api/session`, { method: "POST" });
  if (!response.ok) {
    throw new Error(`Could not create session (${response.status}): ${await response.text()}`);
  }
  return response.json();
}

async function sendMessage(sessionId, message) {
  const response = await fetch(`${apiBase}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, message }),
  });

  if (!response.ok) {
    throw new Error(`Chat request failed (${response.status}): ${await response.text()}`);
  }
  if (!response.body) throw new Error("Chat response did not include a stream.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let answer = "";

  const consumeFrame = (frame) => {
    const data = frame
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");
    if (!data || data === "[DONE]") return;
    const event = JSON.parse(data);
    if (event.error) throw new Error(event.error);
    if (typeof event.delta === "string") answer += event.delta;
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let separator = buffer.match(/\r?\n\r?\n/);
    while (separator) {
      consumeFrame(buffer.slice(0, separator.index));
      buffer = buffer.slice(separator.index + separator[0].length);
      separator = buffer.match(/\r?\n\r?\n/);
    }
  }

  buffer += decoder.decode();
  if (buffer.trim()) consumeFrame(buffer);
  return answer;
}

const firstSession = await createSession();
await sendMessage(
  firstSession.sessionId,
  "For this conversation only, I am evaluating a seed business in Maharashtra and the main challenge is distributor coverage. Please acknowledge briefly.",
);
const followUp = await sendMessage(
  firstSession.sessionId,
  "Which state and business challenge did I mention?",
);
const secondSession = await createSession();
const firstHistoryResponse = await fetch(
  `${apiBase}/api/session?sessionId=${encodeURIComponent(firstSession.sessionId)}`,
  { cache: "no-store" },
);
const secondHistoryResponse = await fetch(
  `${apiBase}/api/session?sessionId=${encodeURIComponent(secondSession.sessionId)}`,
  { cache: "no-store" },
);
if (!firstHistoryResponse.ok || !secondHistoryResponse.ok) {
  throw new Error("Could not restore the Foundry conversation history.");
}
const firstHistory = await firstHistoryResponse.json();
const secondHistory = await secondHistoryResponse.json();

const continuityPassed = /maharashtra/i.test(followUp) && /distributor|coverage/i.test(followUp);
const historyStored = firstHistory.messages.some((item) => item.role === "user" && /maharashtra/i.test(item.content))
  && firstHistory.messages.some((item) => item.role === "assistant");
const isolationPassed = firstSession.sessionId !== secondSession.sessionId && secondHistory.messages.length === 0;

console.log(`[${continuityPassed ? "PASS" : "FAIL"}] Same-chat follow-up uses its prior conversation`);
console.log(`Answer: ${followUp}`);
console.log(`[${historyStored ? "PASS" : "FAIL"}] Foundry stores this chat's user/assistant turns for restoration`);
console.log(`[${isolationPassed ? "PASS" : "FAIL"}] A new chat gets a separate, empty conversation`);

if (!continuityPassed || !historyStored || !isolationPassed) process.exitCode = 1;
