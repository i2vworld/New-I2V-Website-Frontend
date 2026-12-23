import express from "express";
import { DefaultAzureCredential } from "@azure/identity";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 8080);
const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS || "https://i2vworld.com,https://www.i2vworld.com")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

const rateWindows = new Map();
const sessionTurns = new Map();
const configuredRateLimit = Number(process.env.RATE_LIMIT_PER_MINUTE || 20);
const rateLimitPerMinute = Number.isFinite(configuredRateLimit) && configuredRateLimit > 0
  ? Math.floor(configuredRateLimit)
  : 20;
const configuredMaxTurns = Number(process.env.MAX_TURNS_PER_SESSION || 30);
const maxTurnsPerSession = Number.isFinite(configuredMaxTurns) && configuredMaxTurns >= 1
  ? Math.floor(configuredMaxTurns)
  : 30;
const credential = new DefaultAzureCredential();
const widgetFile = fileURLToPath(new URL("./public/widget.js", import.meta.url));
const demoFile = fileURLToPath(new URL("./public/demo.html", import.meta.url));

app.disable("x-powered-by");

app.use((request, response, next) => {
  const origin = request.get("origin");

  if (origin && allowedOrigins.has(origin)) {
    response.set("Access-Control-Allow-Origin", origin);
    response.set("Vary", "Origin");
    response.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    response.set("Access-Control-Allow-Headers", "Content-Type");
  } else if (origin) {
    return response.status(403).json({ error: "Origin is not allowed." });
  }

  if (request.method === "OPTIONS") {
    return response.sendStatus(204);
  }

  next();
});

app.use(express.json({ limit: "4kb", strict: true }));

function clientAddress(request) {
  // App Service supplies X-Forwarded-For. Use its first address for basic
  // abuse throttling; this is not a substitute for an edge WAF.
  return request.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.socket.remoteAddress
    || "unknown";
}

function isRateLimited(request) {
  const now = Date.now();
  const key = clientAddress(request);
  const windowMs = 60_000;
  const limit = rateLimitPerMinute;
  let state = rateWindows.get(key);

  if (!state || now - state.startedAt >= windowMs) {
    state = { startedAt: now, count: 0 };
    rateWindows.set(key, state);
  }

  state.count += 1;
  if (rateWindows.size > 2_000) {
    for (const [address, window] of rateWindows) {
      if (now - window.startedAt >= windowMs) rateWindows.delete(address);
    }
  }
  return state.count > limit;
}

function turnLimitReached(sessionId) {
  const record = sessionTurns.get(sessionId);
  return Boolean(record && record.turns >= maxTurnsPerSession);
}

function rememberTurn(sessionId, turns = 0) {
  sessionTurns.set(sessionId, { turns });
  if (sessionTurns.size > 5_000) {
    sessionTurns.delete(sessionTurns.keys().next().value);
  }
}

function responseText(payload) {
  if (typeof payload.output_text === "string" && payload.output_text.trim()) {
    return payload.output_text.trim();
  }

  const chunks = [];
  for (const item of payload.output || []) {
    if (item.type !== "message") continue;
    for (const content of item.content || []) {
      if (content.type === "output_text" && content.text) chunks.push(content.text);
    }
  }
  return chunks.join("\n").trim();
}

function conversationItemText(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((part) => (typeof part?.text === "string" ? part.text : ""))
    .filter(Boolean)
    .join("");
}

function writeEvent(response, payload) {
  response.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function readFoundryEvent(frame, response, state) {
  const lines = frame.split(/\r?\n/);
  const eventName = lines.find((line) => line.startsWith("event:"))?.slice(6).trim();
  const data = lines
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n");

  if (!data || data === "[DONE]") return;

  try {
    const event = JSON.parse(data);
    const type = event.type || eventName || "";

    if (type === "response.output_text.delta" && typeof event.delta === "string") {
      state.answer += event.delta;
      writeEvent(response, { delta: event.delta });
    } else if (type === "response.failed" || type === "error") {
      state.error = "The assistant encountered an error.";
      const error = event.error || event.response?.error || {};
      const detail = error.message || event.message || "";
      const errorCode = `${error.type || ""} ${error.code || ""} ${detail}`.toLowerCase();
      state.clientError = /rate.?limit|too_many_requests|no_capacity|429/.test(errorCode)
        ? "The assistant is temporarily at capacity. Please wait a short moment and try again."
        : "I couldn’t complete that reply. Please try again.";
      console.error(`Foundry stream event ${type}${detail ? `: ${detail}` : ""}`);
    } else if (type === "response.output_text.done" && !state.answer && typeof event.text === "string") {
      state.answer = event.text;
      writeEvent(response, { delta: event.text });
    } else if (type === "response.completed" && !state.answer && event.response) {
      state.answer = responseText(event.response);
      if (state.answer) writeEvent(response, { delta: state.answer });
    }
  } catch {
    // Ignore non-JSON keepalive frames and continue reading the stream.
  }
}

app.get("/healthz", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/demo", (_request, response) => {
  response.set("Cache-Control", "no-store");
  response.sendFile(demoFile);
});

app.get("/widget.js", (_request, response) => {
  response.sendFile(widgetFile);
});

app.get("/api/session", async (request, response) => {
  if (isRateLimited(request)) {
    return response.status(429).json({ error: "Please wait a moment and try again." });
  }

  const endpoint = process.env.FOUNDRY_PROJECT_ENDPOINT?.replace(/\/+$/, "");
  const conversationId = request.query.sessionId;
  if (!endpoint) {
    return response.status(503).json({ error: "Chat is temporarily unavailable." });
  }
  if (
    typeof conversationId !== "string"
    || conversationId.length < 8
    || conversationId.length > 128
    || !/^conv_[a-zA-Z0-9_-]+$/.test(conversationId)
  ) {
    return response.status(410).json({ error: "This chat session is no longer available. Start a new chat." });
  }
  if (turnLimitReached(conversationId)) {
    return response.status(410).json({ error: "This chat has reached its message limit. Please start a new chat." });
  }

  try {
    const token = await credential.getToken("https://ai.azure.com/.default");
    if (!token) throw new Error("Could not obtain a Microsoft Entra access token.");

    const items = [];
    let after;
    for (let page = 0; page < 5; page += 1) {
      const url = new URL(`${endpoint}/openai/v1/conversations/${encodeURIComponent(conversationId)}/items`);
      url.searchParams.set("limit", "100");
      url.searchParams.set("order", "asc");
      if (after) url.searchParams.set("after", after);

      const foundryResponse = await fetch(url, {
        headers: { Authorization: `Bearer ${token.token}` },
        signal: AbortSignal.timeout(15_000),
      });

      if (!foundryResponse.ok) {
        const errorBody = await foundryResponse.text();
        if (
          foundryResponse.status === 404
          || (foundryResponse.status === 400
            && /invalid conversation id|malformed identifier|conversation.*not found/i.test(errorBody))
        ) {
          return response.status(410).json({ error: "This chat session is no longer available. Start a new chat." });
        }
        console.error(`Foundry history retrieval failed (${foundryResponse.status}): ${errorBody.slice(0, 1_000)}`);
        return response.status(502).json({ error: "I couldn’t restore this chat just now. Please try again." });
      }

      const pageData = await foundryResponse.json();
      items.push(...(pageData.data || []));
      if (!pageData.has_more || !pageData.last_id) break;
      after = pageData.last_id;
    }

    const messages = items
      .filter((item) => item.type === "message" && (item.role === "user" || item.role === "assistant"))
      .map((item) => ({ role: item.role, content: conversationItemText(item.content) }))
      .filter((item) => item.content);

    response.set("Cache-Control", "no-store");
    return response.json({ sessionId: conversationId, messages });
  } catch (error) {
    console.error("Could not restore Foundry conversation:", error?.message || error);
    return response.status(502).json({ error: "Chat is temporarily unavailable. Please try again shortly." });
  }
});

app.post("/api/session", async (request, response) => {
  if (isRateLimited(request)) {
    return response.status(429).json({ error: "Please wait a moment and try again." });
  }

  const endpoint = process.env.FOUNDRY_PROJECT_ENDPOINT?.replace(/\/+$/, "");
  if (!endpoint) {
    return response.status(503).json({ error: "Chat is temporarily unavailable." });
  }

  try {
    const token = await credential.getToken("https://ai.azure.com/.default");
    if (!token) throw new Error("Could not obtain a Microsoft Entra access token.");

    const foundryResponse = await fetch(`${endpoint}/openai/v1/conversations`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        metadata: { application: "i2v-website-assistant" },
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!foundryResponse.ok) {
      const errorBody = await foundryResponse.text();
      console.error(`Foundry conversation creation failed (${foundryResponse.status}): ${errorBody.slice(0, 1_000)}`);
      return response.status(502).json({ error: "I couldn’t start a chat just now. Please try again." });
    }

    const conversation = await foundryResponse.json();
    if (typeof conversation.id !== "string" || !conversation.id) {
      throw new Error("Foundry returned no conversation ID.");
    }

    rememberTurn(conversation.id, 0);
    response.set("Cache-Control", "no-store");
    return response.status(201).json({ sessionId: conversation.id });
  } catch (error) {
    console.error("Could not create a Foundry conversation:", error?.message || error);
    return response.status(502).json({ error: "Chat is temporarily unavailable. Please try again shortly." });
  }
});

app.post("/api/chat", async (request, response) => {
  if (isRateLimited(request)) {
    return response.status(429).json({ error: "Please wait a moment and try again." });
  }

  const { sessionId, message } = request.body || {};
  if (
    typeof sessionId !== "string"
    || typeof message !== "string"
    || message.trim().length === 0
    || message.length > 2_000
  ) {
    return response.status(400).json({ error: "Send a message of up to 2,000 characters." });
  }
  if (
    sessionId.length < 8
    || sessionId.length > 128
    || !/^conv_[a-zA-Z0-9_-]+$/.test(sessionId)
  ) {
    return response.status(410).json({ error: "This chat session is no longer available. Start a new chat." });
  }
  if (turnLimitReached(sessionId)) {
    return response.status(410).json({ error: "This chat has reached its message limit. Please start a new chat." });
  }

  const endpoint = process.env.FOUNDRY_PROJECT_ENDPOINT?.replace(/\/+$/, "");
  const agentName = process.env.FOUNDRY_AGENT_NAME;
  if (!endpoint || !agentName) {
    console.error("Foundry is not configured. Set FOUNDRY_PROJECT_ENDPOINT and FOUNDRY_AGENT_NAME.");
    return response.status(503).json({ error: "Chat is temporarily unavailable. Please try again later." });
  }

  const userMessage = message.trim();

  const abortController = new AbortController();
  response.on("close", () => {
    if (!response.writableEnded) abortController.abort();
  });

  try {
    const token = await credential.getToken("https://ai.azure.com/.default");
    if (!token) throw new Error("Could not obtain a Microsoft Entra access token.");

    const agentReference = {
      name: agentName,
      type: "agent_reference",
      ...(process.env.FOUNDRY_AGENT_VERSION
        ? { version: process.env.FOUNDRY_AGENT_VERSION }
        : {}),
    };

    const requestBody = JSON.stringify({
      conversation: sessionId,
      input: userMessage,
      agent_reference: agentReference,
      max_output_tokens: 450,
      truncation: "auto",
      stream: true,
    });

    // Retry brief 429s (nothing has been streamed yet) so visitors rarely see them.
    let foundryResponse;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      foundryResponse = await fetch(`${endpoint}/openai/v1/responses`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token.token}`,
          "Content-Type": "application/json",
        },
        body: requestBody,
        signal: AbortSignal.any([
          abortController.signal,
          AbortSignal.timeout(45_000),
        ]),
      });
      if (foundryResponse.status !== 429 || attempt === 2) break;
      const retryAfter = Number(foundryResponse.headers.get("retry-after"));
      const waitMs = Math.min(
        Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1_000 : 2_000 * (attempt + 1),
        8_000,
      );
      await foundryResponse.body?.cancel();
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      if (abortController.signal.aborted) return;
    }

    if (!foundryResponse.ok) {
      const errorBody = await foundryResponse.text();
      console.error(`Foundry request failed (${foundryResponse.status}): ${errorBody.slice(0, 1_000)}`);
      if (foundryResponse.status === 429) {
        return response.status(429).json({
          error: "The assistant is temporarily at capacity. Please wait a short moment and try again.",
        });
      }
      if (
        foundryResponse.status === 400
        && /invalid conversation id|malformed identifier|conversation.*not found/i.test(errorBody)
      ) {
        return response.status(410).json({ error: "This chat session is no longer available. Starting a new chat." });
      }
      return response.status(502).json({ error: "I couldn’t reach the assistant just now. Please try again." });
    }

    response.status(200);
    response.set({
      "Cache-Control": "no-cache, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    response.flushHeaders();

    const state = { answer: "", error: null };
    const contentType = foundryResponse.headers.get("content-type") || "";

    if (contentType.includes("text/event-stream") && foundryResponse.body) {
      const reader = foundryResponse.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let separator = buffer.match(/\r?\n\r?\n/);
        while (separator) {
          const boundary = separator.index;
          readFoundryEvent(buffer.slice(0, boundary), response, state);
          buffer = buffer.slice(boundary + separator[0].length);
          separator = buffer.match(/\r?\n\r?\n/);
        }
      }

      buffer += decoder.decode();
      if (buffer.trim()) readFoundryEvent(buffer, response, state);
    } else {
      const payload = await foundryResponse.json();
      state.answer = responseText(payload);
      if (state.answer) writeEvent(response, { delta: state.answer });
    }

    if (state.error) {
      writeEvent(response, { error: state.clientError || "I couldn’t prepare a reply just now. Please try again." });
      return response.end();
    }

    const answer = state.answer.trim();
    if (!answer) {
      console.error("Foundry returned no answer text.");
      writeEvent(response, { error: "I couldn’t prepare a reply just now. Please try again." });
      return response.end();
    }

    writeEvent(response, { done: true });
    const turnRecord = sessionTurns.get(sessionId) || { turns: 0 };
    rememberTurn(sessionId, turnRecord.turns + 1);
    return response.end();
  } catch (error) {
    if (abortController.signal.aborted || response.destroyed) return;
    console.error("Chat request failed:", error?.message || error);
    if (response.headersSent) {
      writeEvent(response, { error: "Chat is temporarily unavailable. Please try again shortly." });
      return response.end();
    }
    return response.status(502).json({ error: "Chat is temporarily unavailable. Please try again shortly." });
  }
});

app.use((error, _request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }

  if (error?.type === "entity.too.large" || error?.status === 413) {
    return response.status(413).json({ error: "Request is too large." });
  }

  if (error instanceof SyntaxError && error?.status === 400 && "body" in error) {
    return response.status(400).json({ error: "Invalid request body." });
  }

  console.error("Unhandled chat request error:", error?.message || error);
  return response.status(500).json({ error: "Chat is temporarily unavailable." });
});

app.listen(port, () => {
  console.log(`I2V chat API listening on port ${port}`);
});
