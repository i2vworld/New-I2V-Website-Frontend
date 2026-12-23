(() => {
  const script = document.currentScript;
  const apiBase = (script?.dataset.apiUrl || new URL(script?.src || location.href).origin)
    .replace(/\/+$/, "");
  const accent = script?.dataset.accent || "#176b4d";

  if (document.getElementById("i2v-chat-launcher")) return;

  const style = document.createElement("style");
  style.textContent = `
    #i2v-chat-launcher, #i2v-chat-panel {
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      box-sizing: border-box;
    }
    #i2v-chat-launcher *, #i2v-chat-panel * { box-sizing: border-box; }
    #i2v-chat-launcher {
      position: fixed; right: 24px; bottom: 24px; z-index: 2147483000;
      border: 0; border-radius: 999px; padding: 14px 20px; color: #fff;
      background: ${accent}; box-shadow: 0 8px 26px #0003; cursor: pointer;
      font-size: 15px; font-weight: 650;
    }
    #i2v-chat-panel {
      position: fixed; right: 24px; bottom: 88px; z-index: 2147483000;
      display: none; flex-direction: column; width: min(380px, calc(100vw - 32px));
      height: min(560px, calc(100vh - 120px)); overflow: hidden;
      border: 1px solid #dce5df; border-radius: 18px; background: #fff;
      color: #17231d; box-shadow: 0 16px 48px #10251c33;
    }
    #i2v-chat-panel[data-open="true"] { display: flex; }
    .i2v-chat-header {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 16px 18px; color: #fff; background: ${accent};
    }
    .i2v-chat-title { margin: 0; font-size: 16px; font-weight: 700; }
    .i2v-chat-subtitle { margin: 3px 0 0; font-size: 12px; opacity: .9; }
    .i2v-chat-close {
      border: 0; background: transparent; color: #fff; cursor: pointer;
      font-size: 24px; line-height: 1; padding: 4px 8px;
    }
    .i2v-chat-messages {
      flex: 1; overflow-y: auto; padding: 16px; background: #f7faf8;
    }
    .i2v-chat-message {
      max-width: 88%; width: fit-content; margin: 0 0 10px; padding: 10px 12px;
      border-radius: 12px; font-size: 14px; line-height: 1.45;
      white-space: pre-wrap; overflow-wrap: anywhere;
    }
    .i2v-chat-message a { color: ${accent}; }
    .i2v-chat-message[data-role="assistant"] { background: #fff; border: 1px solid #e6ece8; }
    .i2v-chat-message[data-role="user"] { margin-left: auto; color: #fff; background: ${accent}; }
    .i2v-chat-status { min-height: 18px; padding: 0 16px; color: #53635a; font-size: 12px; }
    .i2v-chat-form { display: flex; gap: 8px; padding: 12px; border-top: 1px solid #e6ece8; }
    .i2v-chat-input {
      min-width: 0; flex: 1; padding: 11px 12px; border: 1px solid #cbd7cf;
      border-radius: 10px; outline-color: ${accent}; font: inherit; font-size: 14px;
    }
    .i2v-chat-send {
      padding: 0 15px; border: 0; border-radius: 10px; color: #fff;
      background: ${accent}; cursor: pointer; font-weight: 650;
    }
    .i2v-chat-send:disabled { opacity: .6; cursor: wait; }
    @media (max-width: 480px) {
      #i2v-chat-panel { right: 12px; bottom: 82px; height: min(600px, calc(100vh - 105px)); }
      #i2v-chat-launcher { right: 16px; bottom: 16px; }
    }
  `;
  document.head.append(style);

  const launcher = document.createElement("button");
  launcher.id = "i2v-chat-launcher";
  launcher.type = "button";
  launcher.textContent = "Chat with I2V";
  launcher.setAttribute("aria-label", "Open chat with I2V");

  const panel = document.createElement("section");
  panel.id = "i2v-chat-panel";
  panel.setAttribute("aria-label", "Chat with I2V");
  panel.innerHTML = `
    <header class="i2v-chat-header">
      <div>
        <p class="i2v-chat-title">I2V Website Assistant</p>
        <p class="i2v-chat-subtitle">Company and service information</p>
      </div>
      <button class="i2v-chat-close" type="button" aria-label="Close chat">&times;</button>
    </header>
    <div class="i2v-chat-messages" role="log" aria-live="polite"></div>
    <div class="i2v-chat-status" aria-live="polite"></div>
    <form class="i2v-chat-form">
      <input class="i2v-chat-input" type="text" maxlength="2000" autocomplete="off"
        placeholder="Ask us about I2V…" aria-label="Your message" required>
      <button class="i2v-chat-send" type="submit">Send</button>
    </form>
  `;
  document.body.append(launcher, panel);

  const messages = panel.querySelector(".i2v-chat-messages");
  const status = panel.querySelector(".i2v-chat-status");
  const form = panel.querySelector(".i2v-chat-form");
  const input = panel.querySelector(".i2v-chat-input");
  const send = panel.querySelector(".i2v-chat-send");
  const sessionStorageKey = "i2v-website-assistant-session";
  let sessionId;

  try {
    sessionId = window.sessionStorage.getItem(sessionStorageKey) || undefined;
  } catch {
    sessionId = undefined;
  }

  function rememberSession(id) {
    sessionId = id;
    try {
      window.sessionStorage.setItem(sessionStorageKey, id);
    } catch {
      // The active page still keeps the session ID in memory if storage is blocked.
    }
  }

  function forgetSession() {
    sessionId = undefined;
    try {
      window.sessionStorage.removeItem(sessionStorageKey);
    } catch {
      // Ignore storage access errors; a new session can still be created in memory.
    }
  }

  function addMessage(text, role) {
    const bubble = document.createElement("div");
    bubble.className = "i2v-chat-message";
    bubble.dataset.role = role;
    bubble.textContent = text;
    messages.append(bubble);
    messages.scrollTop = messages.scrollHeight;
    return bubble;
  }

  async function startSession(forceNew = false) {
    if (sessionId && !forceNew) {
      const restored = await fetch(
        `${apiBase}/api/session?sessionId=${encodeURIComponent(sessionId)}`,
        { cache: "no-store" },
      );
      if (restored.ok) {
        const data = await restored.json();
        rememberSession(data.sessionId || sessionId);
        for (const item of data.messages || []) {
          if ((item.role === "user" || item.role === "assistant") && item.content) {
            addMessage(item.content, item.role);
          }
        }
        return messages.childElementCount > 0;
      }
      if (restored.status !== 404 && restored.status !== 410) {
        throw new Error("Could not restore this chat. Please try again.");
      }
      forgetSession();
    }

    const result = await fetch(`${apiBase}/api/session`, { method: "POST" });
    if (!result.ok) throw new Error("Could not start chat");
    const data = await result.json();
    rememberSession(data.sessionId);
    return false;
  }

  async function sendChatRequest(message, retryExpiredSession = true) {
    if (!sessionId) await startSession();

    const result = await fetch(`${apiBase}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, message }),
    });

    if (result.status === 410 && retryExpiredSession) {
      await startSession();
      return sendChatRequest(message, false);
    }

    return result;
  }

  launcher.addEventListener("click", async () => {
    panel.dataset.open = panel.dataset.open === "true" ? "false" : "true";
    launcher.setAttribute("aria-expanded", String(panel.dataset.open === "true"));
    if (panel.dataset.open === "true") {
      input.focus();
      if (!messages.childElementCount) {
        try {
          const restored = await startSession();
          if (!restored) {
            addMessage("Hello! I’m I2V’s website assistant. We can help you learn about our services and get in touch with our team.", "assistant");
          }
        } catch {
          addMessage("Hello! I’m I2V’s website assistant. We can help you learn about our services and get in touch with our team.", "assistant");
          status.textContent = "Chat is temporarily unavailable. Please try again later.";
        }
      }
    }
  });

  panel.querySelector(".i2v-chat-close").addEventListener("click", () => {
    panel.dataset.open = "false";
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || send.disabled) return;

    addMessage(message, "user");
    input.value = "";
    send.disabled = true;
    status.textContent = "We’re preparing a reply…";
    let assistantBubble;

    try {
      const result = await sendChatRequest(message);
      const contentType = result.headers.get("content-type") || "";
      if (!result.ok) {
        const data = contentType.includes("application/json") ? await result.json() : {};
        throw new Error(data.error || "Chat is temporarily unavailable.");
      }
      if (!result.body || !contentType.includes("text/event-stream")) {
        throw new Error("Chat returned an unexpected response. Please try again.");
      }

      assistantBubble = addMessage("", "assistant");
      const reader = result.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let streamDone = false;
      let streamError = "";

      const readFrame = (frame) => {
        const data = frame
          .split(/\r?\n/)
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trimStart())
          .join("\n");
        if (!data || data === "[DONE]") return;

        try {
          const eventData = JSON.parse(data);
          if (typeof eventData.delta === "string") {
            assistantBubble.textContent += eventData.delta;
            status.textContent = "";
            messages.scrollTop = messages.scrollHeight;
          }
          if (eventData.error) streamError = eventData.error;
          if (eventData.done) streamDone = true;
        } catch {
          // Ignore malformed keepalive frames and continue reading.
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let separator = buffer.match(/\r?\n\r?\n/);
        while (separator) {
          const boundary = separator.index;
          readFrame(buffer.slice(0, boundary));
          buffer = buffer.slice(boundary + separator[0].length);
          separator = buffer.match(/\r?\n\r?\n/);
        }
      }

      buffer += decoder.decode();
      if (buffer.trim()) readFrame(buffer);
      if (streamError) throw new Error(streamError);
      if (!streamDone) throw new Error("The reply ended before it was complete.");
      status.textContent = "";
    } catch (error) {
      const message = error.message || "Chat is temporarily unavailable.";
      if (assistantBubble) {
        assistantBubble.textContent = assistantBubble.textContent
          ? `${assistantBubble.textContent}\n\n${message}`
          : message;
        messages.scrollTop = messages.scrollHeight;
        status.textContent = "";
      } else {
        status.textContent = message;
      }
    } finally {
      send.disabled = false;
      input.focus();
    }
  });
})();
