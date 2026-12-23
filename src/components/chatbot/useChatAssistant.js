import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ChatApiError,
  createChatSession,
  fetchChatSession,
  isAbortError,
  streamChatMessage,
} from './chatApi'
import { CHATBOT_API_URL, IS_CHATBOT_CONFIGURED } from './chatConfig'

export const CHAT_GREETING =
  "Hello! I'm I2V's website assistant. We can help you learn about our services and get in touch with our team."

const SESSION_STORAGE_KEY = 'i2v-website-assistant-session'
const MAX_MESSAGE_LENGTH = 2000

function createGreeting() {
  return {
    id: 'greeting',
    role: 'assistant',
    content: CHAT_GREETING,
    greeting: true,
  }
}

function toUiError(error) {
  if (error instanceof ChatApiError) {
    return {
      message: error.message,
      code: error.code,
      status: error.status,
      retryable: error.retryable,
    }
  }

  return {
    message: 'Chat is temporarily unavailable. Please try again.',
    code: 'unexpected',
    status: 0,
    retryable: true,
  }
}

function readStoredSessionId() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const value = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
    return typeof value === 'string' && value.trim() ? value.trim() : null
  } catch {
    return null
  }
}

function rememberSessionId(sessionId) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId)
  } catch {
    // The active tab still keeps the opaque session ID in memory.
  }
}

function forgetStoredSessionId() {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // Ignore storage access errors; a new session can still be created.
  }
}

export function useChatAssistant({ isOpen = false } = {}) {
  const [initialStoredSessionId] = useState(() =>
    IS_CHATBOT_CONFIGURED ? readStoredSessionId() : null,
  )
  const [messages, setMessages] = useState(() => [createGreeting()])
  const [connection, setConnection] = useState(
    IS_CHATBOT_CONFIGURED ? 'idle' : 'unconfigured',
  )
  const [generation, setGeneration] = useState('idle')
  const [error, setError] = useState(null)

  const isMountedRef = useRef(true)
  const messageSeqRef = useRef(0)
  const sessionIdRef = useRef(initialStoredSessionId)
  const needsRestoreRef = useRef(Boolean(initialStoredSessionId))
  const sessionPromiseRef = useRef(null)
  const sessionAbortRef = useRef(null)
  const chatAbortRef = useRef(null)
  const requestSeqRef = useRef(0)
  const busyRef = useRef(false)
  const generationRef = useRef('idle')
  const lastFailedMessageRef = useRef(null)

  const nextMessageId = (prefix) => {
    messageSeqRef.current += 1
    return `${prefix}-${messageSeqRef.current}`
  }

  const setGenerationValue = useCallback((value) => {
    generationRef.current = value
    if (isMountedRef.current) {
      setGeneration(value)
    }
  }, [])

  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
      requestSeqRef.current += 1
      chatAbortRef.current?.abort()
      chatAbortRef.current = null
    }
  }, [])

  const startSession = useCallback(async () => {
    if (!IS_CHATBOT_CONFIGURED) {
      if (isMountedRef.current) {
        setConnection('unconfigured')
      }
      return null
    }

    if (sessionIdRef.current && !needsRestoreRef.current) {
      if (isMountedRef.current) {
        setConnection('ready')
      }
      return sessionIdRef.current
    }

    if (sessionPromiseRef.current) {
      return sessionPromiseRef.current
    }

    if (isMountedRef.current) {
      setConnection('connecting')
      setError(null)
    }

    const controller = new AbortController()
    sessionAbortRef.current = controller

    let promise
    promise = (async () => {
      try {
        let resolvedSessionId = sessionIdRef.current

        if (resolvedSessionId && needsRestoreRef.current) {
          const storedId = resolvedSessionId

          try {
            const restored = await fetchChatSession(CHATBOT_API_URL, storedId, {
              signal: controller.signal,
            })

            if (controller.signal.aborted) {
              return null
            }

            resolvedSessionId = restored.sessionId || storedId
            sessionIdRef.current = resolvedSessionId
            needsRestoreRef.current = false
            rememberSessionId(resolvedSessionId)

            if (restored.messages.length > 0) {
              const restoredMessages = restored.messages.map((item) => ({
                id: nextMessageId(item.role === 'user' ? 'user' : 'assistant'),
                role: item.role,
                content: item.content,
              }))

              if (isMountedRef.current) {
                setMessages(restoredMessages)
                lastFailedMessageRef.current = null
              }
            }
          } catch (restoreError) {
            if (isAbortError(restoreError) || controller.signal.aborted) {
              return null
            }

            if (
              restoreError instanceof ChatApiError &&
              restoreError.code === 'session_expired'
            ) {
              // The stored conversation no longer exists: start a fresh one.
              sessionIdRef.current = null
              needsRestoreRef.current = false
              resolvedSessionId = null
              forgetStoredSessionId()
            } else {
              if (isMountedRef.current && sessionAbortRef.current === controller) {
                setConnection('unavailable')
                setError({ ...toUiError(restoreError), retryAction: 'session' })
              }
              return null
            }
          }
        }

        if (controller.signal.aborted) {
          return null
        }

        if (!resolvedSessionId) {
          const sessionId = await createChatSession(CHATBOT_API_URL, {
            signal: controller.signal,
          })

          if (controller.signal.aborted) {
            return null
          }

          resolvedSessionId = sessionId
          sessionIdRef.current = sessionId
          needsRestoreRef.current = false
          rememberSessionId(sessionId)
        }

        if (isMountedRef.current && sessionAbortRef.current === controller) {
          setConnection('ready')
        }

        return resolvedSessionId
      } catch (sessionError) {
        if (isAbortError(sessionError) || controller.signal.aborted) {
          return null
        }

        if (isMountedRef.current && sessionAbortRef.current === controller) {
          setConnection('unavailable')
          setError({ ...toUiError(sessionError), retryAction: 'session' })
        }

        return null
      } finally {
        if (sessionPromiseRef.current === promise) {
          sessionPromiseRef.current = null
        }
        if (sessionAbortRef.current === controller) {
          sessionAbortRef.current = null
        }
      }
    })()

    sessionPromiseRef.current = promise
    return promise
  }, [])

  useEffect(() => {
    if (!isOpen || !IS_CHATBOT_CONFIGURED) {
      return
    }

    if (
      connection === 'idle' &&
      (needsRestoreRef.current || !sessionIdRef.current)
    ) {
      void startSession()
    }
  }, [connection, isOpen, startSession])

  const sendMessage = async (rawText, { isRetry = false } = {}) => {
    const message = typeof rawText === 'string' ? rawText.trim() : ''

    if (!IS_CHATBOT_CONFIGURED) {
      setConnection('unconfigured')
      return
    }

    if (!message) {
      return
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      setError({
        message: 'Send a message of up to 2,000 characters.',
        code: 'invalid_request',
        status: 400,
        retryable: false,
        retryAction: null,
      })
      return
    }

    if (busyRef.current) {
      return
    }

    if (needsRestoreRef.current) {
      // Finish restoring the prior conversation before adding this turn so the
      // restored history cannot replace the new visitor message.
      busyRef.current = true
      const restoredSessionId = await startSession()
      busyRef.current = false

      if (!restoredSessionId) {
        lastFailedMessageRef.current = message
        setError((current) =>
          current
            ? { ...current, retryAction: 'message' }
            : {
                message: 'Could not start the chat. Please try again.',
                code: 'session_failed',
                status: 0,
                retryable: true,
                retryAction: 'message',
              },
        )
        return
      }
    }

    if (busyRef.current) {
      return
    }

    busyRef.current = true
    requestSeqRef.current += 1
    const requestId = requestSeqRef.current
    const assistantId = nextMessageId('assistant')
    const userId = nextMessageId('user')

    lastFailedMessageRef.current = message
    setError(null)
    setMessages((current) => {
      let next = current

      if (isRetry) {
        const last = next[next.length - 1]
        if (last?.role === 'assistant' && last.incomplete) {
          next = next.slice(0, -1)
        }
      } else {
        next = [...next, { id: userId, role: 'user', content: message }]
      }

      return [
        ...next,
        {
          id: assistantId,
          role: 'assistant',
          content: '',
          pending: true,
          streaming: false,
        },
      ]
    })
    setGenerationValue('waiting')

    let sessionId = sessionIdRef.current

    if (!sessionId || needsRestoreRef.current) {
      sessionId = await startSession()

      if (requestSeqRef.current !== requestId) {
        return
      }

      if (!sessionId) {
        busyRef.current = false
        lastFailedMessageRef.current = message
        setMessages((current) =>
          current.filter((entry) => entry.id !== assistantId),
        )
        setGenerationValue('idle')
        setError((current) => {
          if (current) {
            return { ...current, retryAction: 'message' }
          }
          return {
            message: 'Could not start the chat. Please try again.',
            code: 'session_failed',
            status: 0,
            retryable: true,
            retryAction: 'message',
          }
        })
        return
      }
    }

    while (true) {
      if (requestSeqRef.current !== requestId) {
        return
      }

      const controller = new AbortController()
      chatAbortRef.current = controller
      let receivedDelta = false

      try {
        await streamChatMessage(CHATBOT_API_URL, {
          sessionId,
          message,
          signal: controller.signal,
          onDelta: (delta) => {
            if (requestSeqRef.current !== requestId) {
              return
            }

            if (!receivedDelta) {
              receivedDelta = true
              if (generationRef.current === 'waiting') {
                setGenerationValue('streaming')
              }
            }

            setMessages((current) =>
              current.map((entry) =>
                entry.id === assistantId
                  ? {
                      ...entry,
                      content: entry.content + delta,
                      pending: false,
                      streaming: true,
                    }
                  : entry,
              ),
            )
          },
        })

        if (requestSeqRef.current !== requestId) {
          return
        }

        if (!receivedDelta) {
          throw new ChatApiError(
            'The assistant returned an empty reply. Please try again.',
            { code: 'empty_reply', retryable: true },
          )
        }

        setMessages((current) =>
          current.map((entry) =>
            entry.id === assistantId
              ? { ...entry, pending: false, streaming: false, incomplete: false }
              : entry,
          ),
        )
        lastFailedMessageRef.current = null
        setError(null)
        break
      } catch (streamError) {
        if (isAbortError(streamError) || requestSeqRef.current !== requestId) {
          return
        }

        if (
          !receivedDelta &&
          streamError instanceof ChatApiError &&
          streamError.code === 'session_expired' &&
          streamError.status === 410
        ) {
          // Phase 2 stale conversation: discard it, start a fresh one and
          // resend this message once without duplicating the visitor bubble.
          sessionIdRef.current = null
          needsRestoreRef.current = false
          forgetStoredSessionId()
          chatAbortRef.current = null
          setGenerationValue('waiting')
          setMessages((current) =>
            current.map((entry) =>
              entry.id === assistantId
                ? {
                    ...entry,
                    content: '',
                    pending: true,
                    streaming: false,
                    incomplete: false,
                  }
                : entry,
            ),
          )

          sessionId = await startSession()

          if (requestSeqRef.current !== requestId) {
            return
          }

          if (sessionId) {
            continue
          }

          busyRef.current = false
          lastFailedMessageRef.current = message
          setMessages((current) =>
            current.filter((entry) => entry.id !== assistantId),
          )
          setGenerationValue('idle')
          setError((current) => ({
            ...(current || {
              message: 'Could not start a new chat. Please try again.',
              code: 'session_failed',
              status: 0,
              retryable: true,
            }),
            retryAction: 'message',
          }))
          return
        }

        if (
          streamError instanceof ChatApiError &&
          streamError.code === 'session_expired'
        ) {
          sessionIdRef.current = null
          needsRestoreRef.current = false
          forgetStoredSessionId()
        }

        lastFailedMessageRef.current = message
        setError({ ...toUiError(streamError), retryAction: 'message' })
        setMessages((current) => {
          const index = current.findIndex((entry) => entry.id === assistantId)
          if (index === -1) {
            return current
          }

          const target = current[index]

          if (!target.content) {
            return [...current.slice(0, index), ...current.slice(index + 1)]
          }

          return current.map((entry) =>
            entry.id === assistantId
              ? { ...entry, pending: false, streaming: false, incomplete: true }
              : entry,
          )
        })
        busyRef.current = false
        setGenerationValue('idle')
        return
      } finally {
        if (chatAbortRef.current === controller) {
          chatAbortRef.current = null
        }
      }
    }

    if (requestSeqRef.current !== requestId) {
      return
    }

    busyRef.current = false
    setGenerationValue('idle')
  }

  const retry = () => {
    if (!IS_CHATBOT_CONFIGURED || busyRef.current) {
      return
    }

    const retryMessage = lastFailedMessageRef.current
    const shouldRetryMessage =
      error?.retryAction === 'message' &&
      typeof retryMessage === 'string' &&
      retryMessage.length > 0

    setError(null)

    if (shouldRetryMessage) {
      void sendMessage(retryMessage, { isRetry: true })
      return
    }

    void startSession()
  }

  const startNewChat = useCallback(() => {
    requestSeqRef.current += 1
    chatAbortRef.current?.abort()
    chatAbortRef.current = null
    sessionAbortRef.current?.abort()
    sessionAbortRef.current = null
    sessionPromiseRef.current = null
    sessionIdRef.current = null
    needsRestoreRef.current = false
    forgetStoredSessionId()
    lastFailedMessageRef.current = null
    busyRef.current = false

    setError(null)
    setMessages([createGreeting()])
    setGenerationValue('idle')

    if (!IS_CHATBOT_CONFIGURED) {
      setConnection('unconfigured')
      return
    }

    setConnection('idle')
    if (isOpen) {
      void startSession()
    }
  }, [isOpen, setGenerationValue, startSession])

  return {
    messages,
    connection,
    generation,
    error,
    isBusy: generation !== 'idle',
    isConfigured: IS_CHATBOT_CONFIGURED,
    sendMessage,
    retry,
    startNewChat,
  }
}
