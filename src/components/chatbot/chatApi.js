export class ChatApiError extends Error {
  constructor(
    message,
    { code = 'unknown', status = 0, retryable = false, cause } = {},
  ) {
    super(message)
    this.name = 'ChatApiError'
    this.code = code
    this.status = status
    this.retryable = retryable
    if (cause !== undefined) {
      this.cause = cause
    }
  }
}

export function isAbortError(error) {
  return error?.name === 'AbortError'
}

/**
 * Parse one SSE frame into zero or more JSON event objects.
 * Handles multi-line data fields, ignores keepalive/malformed frames, and
 * ignores the standard [DONE] terminator used by the Foundry upstream stream.
 */
export function parseSseFrame(frame) {
  const data = String(frame ?? '')
    .split(/\r?\n/)
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trimStart())
    .join('\n')

  if (!data || data.trim() === '[DONE]') {
    return []
  }

  try {
    const event = JSON.parse(data)
    return event && typeof event === 'object' && !Array.isArray(event)
      ? [event]
      : []
  } catch {
    return []
  }
}

async function readErrorPayload(response, contentType) {
  try {
    if (contentType.includes('application/json')) {
      const payload = await response.json()
      if (payload && typeof payload.error === 'string') {
        return payload.error.trim()
      }
      return ''
    }

    const text = await response.text()
    if (!text || text.trimStart().startsWith('<')) {
      return ''
    }

    try {
      const payload = JSON.parse(text)
      if (payload && typeof payload.error === 'string') {
        return payload.error.trim()
      }
    } catch {
      // Ignore non-JSON error bodies.
    }
  } catch {
    // Ignore unreadable error bodies; callers use a safe fallback message.
  }

  return ''
}

function createHttpError(status, serverMessage, context) {
  const message = typeof serverMessage === 'string' ? serverMessage.trim() : ''
  const fallback =
    context === 'session'
      ? 'Could not start the chat. Please try again.'
      : 'Chat is temporarily unavailable. Please try again.'

  switch (status) {
    case 400:
      return new ChatApiError(
        message || 'Send a message of up to 2,000 characters.',
        { code: 'invalid_request', status, retryable: false },
      )
    case 401:
      return new ChatApiError(
        message || 'This chat has expired. Please start a new chat.',
        { code: 'session_expired', status, retryable: true },
      )
    case 410:
      return new ChatApiError(
        message || 'This chat is no longer available. Start a new chat.',
        { code: 'session_expired', status, retryable: true },
      )
    case 403:
      return new ChatApiError(
        "Chat isn't available from this site yet. Please contact I2V directly.",
        { code: 'forbidden', status, retryable: false },
      )
    case 404:
      return new ChatApiError(
        'Chat is temporarily unavailable. Please contact I2V directly.',
        { code: 'not_found', status, retryable: false },
      )
    case 429:
      return new ChatApiError(
        message || 'Please wait a moment and try again.',
        { code: 'rate_limited', status, retryable: true },
      )
    case 502:
    case 503:
      return new ChatApiError(
        message || 'Chat is temporarily unavailable. Please contact I2V directly.',
        { code: 'unavailable', status, retryable: true },
      )
    default:
      return new ChatApiError(message || fallback, {
        code: 'http_error',
        status,
        retryable: status >= 500,
      })
  }
}

function networkError(error) {
  return new ChatApiError(
    "Can't reach the chat service. Check your connection and try again.",
    { code: 'network', retryable: true, cause: error },
  )
}

export async function createChatSession(apiBaseUrl, { signal } = {}) {
  let response

  try {
    response = await fetch(`${apiBaseUrl}/api/session`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch (error) {
    if (isAbortError(error)) {
      throw error
    }
    throw networkError(error)
  }

  if (!response.ok) {
    const contentType = response.headers.get('content-type') || ''
    const serverMessage = await readErrorPayload(response, contentType)
    throw createHttpError(response.status, serverMessage, 'session')
  }

  let data
  try {
    data = await response.json()
  } catch (error) {
    throw new ChatApiError(
      'The chat service returned an unexpected response. Please try again.',
      { code: 'invalid_response', status: response.status, retryable: true, cause: error },
    )
  }

  if (!data || typeof data.sessionId !== 'string' || !data.sessionId.trim()) {
    throw new ChatApiError(
      'The chat service returned an unexpected response. Please try again.',
      { code: 'invalid_response', status: response.status, retryable: true },
    )
  }

  return data.sessionId
}

/**
 * Restore this tab's prior conversation from the server. Resolves with the
 * opaque session ID and its restored user/assistant messages. Stale/expired
 * conversations (HTTP 404/410) throw a session_expired ChatApiError so the
 * caller can discard the stored ID and start a fresh conversation.
 */
export async function fetchChatSession(apiBaseUrl, sessionId, { signal } = {}) {
  const id = typeof sessionId === 'string' ? sessionId.trim() : ''

  if (!id) {
    throw new ChatApiError('This chat has expired. Please start a new chat.', {
      code: 'session_expired',
      status: 410,
      retryable: true,
    })
  }

  let response
  try {
    response = await fetch(
      `${apiBaseUrl}/api/session?sessionId=${encodeURIComponent(id)}`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal,
      },
    )
  } catch (error) {
    if (isAbortError(error)) {
      throw error
    }
    throw networkError(error)
  }

  if (!response.ok) {
    const contentType = response.headers.get('content-type') || ''
    const serverMessage = await readErrorPayload(response, contentType)

    if (response.status === 404 || response.status === 410) {
      throw new ChatApiError(
        serverMessage || 'This chat is no longer available. Start a new chat.',
        { code: 'session_expired', status: response.status, retryable: true },
      )
    }

    throw createHttpError(response.status, serverMessage, 'session')
  }

  let data
  try {
    data = await response.json()
  } catch (error) {
    throw new ChatApiError(
      'The chat service returned an unexpected response. Please try again.',
      { code: 'invalid_response', status: response.status, retryable: true, cause: error },
    )
  }

  if (!data || typeof data !== 'object' || !Array.isArray(data.messages)) {
    throw new ChatApiError(
      'The chat service returned an unexpected response. Please try again.',
      { code: 'invalid_response', status: response.status, retryable: true },
    )
  }

  const messages = data.messages
    .filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string' &&
        item.content.trim().length > 0,
    )
    .map((item) => ({ role: item.role, content: item.content }))

  const restoredId =
    typeof data.sessionId === 'string' && data.sessionId.trim()
      ? data.sessionId.trim()
      : id

  return { sessionId: restoredId, messages }
}

/**
 * Send a message and consume the server's text/event-stream response
 * incrementally. Resolves only after a terminal {"done":true} frame; throws a
 * ChatApiError for HTTP failures, stream errors, and incomplete replies.
 */
export async function streamChatMessage(
  apiBaseUrl,
  { sessionId, message, signal, onDelta } = {},
) {
  let response

  try {
    response = await fetch(`${apiBaseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        Accept: 'text/event-stream',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sessionId, message }),
      signal,
    })
  } catch (error) {
    if (isAbortError(error)) {
      throw error
    }
    throw networkError(error)
  }

  const contentType = response.headers.get('content-type') || ''

  if (!response.ok) {
    const serverMessage = await readErrorPayload(response, contentType)
    throw createHttpError(response.status, serverMessage, 'chat')
  }

  if (!response.body || !contentType.includes('text/event-stream')) {
    throw new ChatApiError(
      'Chat returned an unexpected response. Please try again.',
      { code: 'unexpected_response', status: response.status, retryable: true },
    )
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let streamDone = false
  let streamError = ''

  const processFrame = (frame) => {
    const events = parseSseFrame(frame)
    for (const event of events) {
      if (typeof event.delta === 'string' && event.delta.length > 0) {
        onDelta?.(event.delta)
      }
      if (typeof event.error === 'string' && event.error.trim()) {
        streamError = event.error.trim()
      }
      if (event.done === true) {
        streamDone = true
      }
    }
  }

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })

      let separator = buffer.match(/\r?\n\r?\n/)
      while (separator) {
        const boundary = separator.index
        processFrame(buffer.slice(0, boundary))
        buffer = buffer.slice(boundary + separator[0].length)
        separator = buffer.match(/\r?\n\r?\n/)
      }
    }

    buffer += decoder.decode()
    if (buffer.trim()) {
      processFrame(buffer)
    }
  } catch (error) {
    if (isAbortError(error)) {
      throw error
    }
    throw new ChatApiError(
      'The connection was interrupted before the reply finished. Please try again.',
      { code: 'stream_interrupted', retryable: true, cause: error },
    )
  } finally {
    try {
      reader.releaseLock()
    } catch {
      // The reader may already be released by the browser.
    }
  }

  if (streamError) {
    throw new ChatApiError(streamError, {
      code: 'stream_error',
      retryable: true,
    })
  }

  if (!streamDone) {
    throw new ChatApiError(
      'The reply ended before it was complete. Please try again.',
      { code: 'stream_incomplete', retryable: true },
    )
  }
}
