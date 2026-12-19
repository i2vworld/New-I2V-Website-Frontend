import { useEffect, useId, useRef, useState } from 'react'
import {
  AlertCircle,
  Mail,
  Phone,
  RotateCcw,
  Send,
  X,
} from 'lucide-react'
import { company } from '../../content/company'
import { RobotAssistantArt } from '../public/RobotAssistant'
import { ChatMessage } from './ChatMessage'
import { useChatAssistant } from './useChatAssistant'
import './ChatWidget.css'

function NotConfiguredNotice() {
  return (
    <div className="i2v-chat__notice" role="status">
      <div className="i2v-chat__notice-head">
        <span className="i2v-chat__notice-icon" aria-hidden="true">
          <AlertCircle size={16} strokeWidth={2.2} />
        </span>
        <div>
          <p className="i2v-chat__notice-title">Chat is not configured yet</p>
          <p className="i2v-chat__notice-text">
            Our website assistant isn&apos;t available in this environment yet.
            Please reach the I2V team directly.
          </p>
        </div>
      </div>

      <div className="i2v-chat__notice-links">
        <a
          className="i2v-chat__contact-link"
          href={`mailto:${company.email}`}
        >
          <Mail size={14} strokeWidth={2.2} aria-hidden="true" />
          <span>{company.email}</span>
        </a>
        <a
          className="i2v-chat__contact-link"
          href={`tel:${company.phoneHref}`}
        >
          <Phone size={14} strokeWidth={2.2} aria-hidden="true" />
          <span>{company.phone}</span>
        </a>
      </div>
    </div>
  )
}

function ErrorBanner({ error, isBusy, onRetry }) {
  const canRetry = Boolean(error?.retryable)
  const showHelp = !canRetry || error?.code === 'unavailable'

  return (
    <div className="i2v-chat__error" role="alert">
      <span className="i2v-chat__error-icon" aria-hidden="true">
        <AlertCircle size={16} strokeWidth={2.2} />
      </span>

      <div className="i2v-chat__error-body">
        <p className="i2v-chat__error-text">{error.message}</p>
        {showHelp ? (
          <p className="i2v-chat__error-help">
            Email{' '}
            <a
              className="i2v-chat__error-link"
              href={`mailto:${company.email}`}
            >
              {company.email}
            </a>{' '}
            or call{' '}
            <a
              className="i2v-chat__error-link"
              href={`tel:${company.phoneHref}`}
            >
              {company.phone}
            </a>
            .
          </p>
        ) : null}
      </div>

      {canRetry ? (
        <button
          type="button"
          className="i2v-chat__retry"
          onClick={onRetry}
          disabled={isBusy}
          aria-label="Retry"
        >
          <RotateCcw size={13} strokeWidth={2.4} aria-hidden="true" />
          <span>Retry</span>
        </button>
      ) : null}
    </div>
  )
}

export function ChatWidget({ open = false, onClose }) {
  const uid = useId().replace(/:/g, '')
  const titleId = `i2v-chat-title-${uid}`
  const inputId = `i2v-chat-input-${uid}`
  const hintId = `i2v-chat-hint-${uid}`

  const {
    messages,
    connection,
    generation,
    error,
    isBusy,
    isConfigured,
    sendMessage,
    retry,
    startNewChat,
  } = useChatAssistant({ isOpen: open })

  const [draft, setDraft] = useState('')
  const panelRef = useRef(null)
  const inputRef = useRef(null)
  const messagesRef = useRef(null)
  const wasBusyRef = useRef(false)

  const isConnecting = connection === 'connecting'
  const showConnecting = isConfigured && isConnecting && !error
  const canUseNewChat = isConfigured && connection !== 'connecting'
  const canSend = isConfigured && !isBusy && draft.trim().length > 0

  const dotState = !isConfigured
    ? 'unconfigured'
    : connection === 'connecting'
      ? 'connecting'
      : connection === 'unavailable'
        ? 'unavailable'
        : generation !== 'idle'
          ? 'active'
          : 'ready'

  const liveStatus = !isConfigured
    ? ''
    : connection === 'connecting'
      ? 'Connecting to the assistant.'
      : generation === 'waiting'
        ? 'The assistant is preparing a reply.'
        : generation === 'streaming'
          ? 'The assistant is replying.'
          : ''

  useEffect(() => {
    if (!open) {
      return undefined
    }

    const frame = window.requestAnimationFrame(() => {
      if (isConfigured) {
        inputRef.current?.focus({ preventScroll: true })
      } else {
        panelRef.current?.focus({ preventScroll: true })
      }
    })

    return () => window.cancelAnimationFrame(frame)
  }, [isConfigured, open])

  useEffect(() => {
    if (!open) {
      return undefined
    }

    const handleKeyDown = (event) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        event.isComposing
      ) {
        return
      }

      const panel = panelRef.current
      if (panel && !panel.contains(document.activeElement)) {
        return
      }

      event.preventDefault()
      onClose?.()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose, open])

  useEffect(() => {
    const container = messagesRef.current
    if (!container) {
      return
    }

    container.scrollTop = container.scrollHeight
  }, [error, isConnecting, messages, open])

  useEffect(() => {
    const wasBusy = wasBusyRef.current
    wasBusyRef.current = isBusy

    if (!open || !isConfigured || !wasBusy || isBusy) {
      return
    }

    const active = document.activeElement
    if (!active || active === document.body || panelRef.current?.contains(active)) {
      inputRef.current?.focus({ preventScroll: true })
    }
  }, [isBusy, isConfigured, open])

  useEffect(() => {
    const field = inputRef.current
    if (!field) {
      return
    }

    field.style.height = 'auto'
    const nextHeight = Math.min(Math.max(field.scrollHeight, 42), 108)
    field.style.height = `${nextHeight}px`
  }, [draft, open])

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!canSend) {
      return
    }

    const message = draft.trim()
    if (!message) {
      return
    }

    setDraft('')
    void sendMessage(message)
  }

  const handleComposerKeyDown = (event) => {
    if (
      event.key !== 'Enter' ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    ) {
      return
    }

    event.preventDefault()
    if (canSend) {
      event.currentTarget.form?.requestSubmit()
    }
  }

  const handleNewChat = () => {
    if (!canUseNewChat) {
      return
    }

    startNewChat()
    window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true })
    })
  }

  return (
    <section
      ref={panelRef}
      id="i2v-chat-panel"
      className="i2v-chat-panel"
      data-open={open ? 'true' : 'false'}
      data-connection={connection}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      aria-hidden={!open}
      tabIndex={-1}
    >
      <header className="i2v-chat__header">
        <span className="i2v-chat__avatar" aria-hidden="true">
          <RobotAssistantArt className="i2v-chat__avatar-art" />
        </span>

        <div className="i2v-chat__heading">
          <div className="i2v-chat__title-row">
            <span
              className="i2v-chat__status-dot"
              data-state={dotState}
              aria-hidden="true"
            />
            <h2 id={titleId} className="i2v-chat__title">
              I2V Website Assistant
            </h2>
          </div>
          <p className="i2v-chat__subtitle">
            Company &amp; service information
          </p>
        </div>

        <div className="i2v-chat__actions">
          <button
            type="button"
            className="i2v-chat__icon-button"
            onClick={handleNewChat}
            disabled={!canUseNewChat}
            aria-label="Start a new chat"
            title="New chat"
          >
            <RotateCcw size={16} strokeWidth={2.2} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="i2v-chat__icon-button"
            onClick={() => onClose?.()}
            aria-label="Close chat"
            title="Close chat"
          >
            <X size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="i2v-chat__body">
        <div
          ref={messagesRef}
          className="i2v-chat__messages"
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
          aria-label="Chat messages"
          aria-busy={isBusy}
        >
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          {!isConfigured ? <NotConfiguredNotice /> : null}
        </div>

        {showConnecting ? (
          <div className="i2v-chat__connection" aria-hidden="true">
            <span className="i2v-chat__spinner" />
            <span>Connecting to assistant…</span>
          </div>
        ) : null}

        {error ? (
          <ErrorBanner error={error} isBusy={isBusy} onRetry={retry} />
        ) : null}

        <form className="i2v-chat__form" onSubmit={handleSubmit} noValidate>
          <div className="i2v-chat__composer">
            <label className="i2v-chat__sr-only" htmlFor={inputId}>
              Ask I2V a question
            </label>

            <div className="i2v-chat__field">
              <textarea
                id={inputId}
                ref={inputRef}
                className="i2v-chat__input"
                rows={1}
                maxLength={2000}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder={
                  isConfigured
                    ? 'Ask about our services…'
                    : 'Chat is not configured yet'
                }
                disabled={!isConfigured}
                aria-describedby={hintId}
                autoComplete="off"
                enterKeyHint="send"
              />
            </div>

            <button
              type="submit"
              className="i2v-chat__send"
              disabled={!canSend}
              aria-label={isBusy ? 'Sending message' : 'Send message'}
              title="Send message"
            >
              {isBusy ? (
                <span className="i2v-chat__button-spinner" aria-hidden="true" />
              ) : (
                <Send size={18} strokeWidth={2.3} aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="i2v-chat__meta">
            <span className="i2v-chat__meta-text">
              AI assistant · Company &amp; service information
            </span>
            {draft.length > 1800 ? (
              <span className="i2v-chat__counter" aria-live="polite">
                {draft.length}/2000
              </span>
            ) : null}
          </div>

          <p id={hintId} className="i2v-chat__sr-only">
            Press Enter to send, or Shift+Enter for a new line. Maximum 2,000
            characters.
          </p>
        </form>
      </div>

      <div
        className="i2v-chat__sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {liveStatus}
      </div>
    </section>
  )
}
