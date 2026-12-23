import { TypingIndicator } from './TypingIndicator'

const MESSAGE_TOKEN_PATTERN =
  /\[([^\]\n]{1,160})\]\((https:\/\/(?:www\.)?i2vworld\.com(?:\/[^\s)]*)?)\)|(https:\/\/(?:www\.)?i2vworld\.com(?:\/[^\s<>"']*)?)/gi

/**
 * File Search occasionally returns internal citation markers alongside the
 * answer. Strip those markers (complete or partially streamed) without
 * touching normal text, Markdown links, or approved i2vworld.com URLs.
 */
const CITATION_ARTIFACT_PATTERN =
  /【(?:\d+:\d+(?:-\d+)?†[^】\n]*(?:】|$)|[^】\n]*(?:†|\.md)(?:】|$))/g
const PARTIAL_CITATION_PATTERN =
  /\s*(?:【(?:\d+(?::\d*(?:-\d*)?(?:†[^】\n]*)?)?)?|【)$/

export function stripCitationArtifacts(content) {
  return String(content ?? '')
    .replace(CITATION_ARTIFACT_PATTERN, '')
    .replace(PARTIAL_CITATION_PATTERN, '')
}

function isApprovedUrl(value) {
  try {
    const parsed = new URL(value)
    const host = parsed.hostname.toLowerCase()
    return (
      parsed.protocol === 'https:' &&
      (host === 'i2vworld.com' || host === 'www.i2vworld.com')
    )
  } catch {
    return false
  }
}

function splitTrailingPunctuation(value) {
  let url = value
  let trailing = ''

  while (/[.,;:!?)\]]$/.test(url)) {
    trailing = url.slice(-1) + trailing
    url = url.slice(0, -1)
  }

  return { url, trailing }
}

/**
 * Render assistant text as plain React text. Only HTTPS links to approved
 * i2vworld.com hosts become clickable; raw HTML is never injected.
 */
export function renderMessageContent(content) {
  const text = stripCitationArtifacts(content)
  const nodes = []
  let lastIndex = 0
  let key = 0

  for (const match of text.matchAll(MESSAGE_TOKEN_PATTERN)) {
    const index = match.index ?? 0

    if (index > lastIndex) {
      nodes.push(text.slice(lastIndex, index))
    }

    const markdownLabel = match[1]
    const markdownUrl = match[2]
    const bareUrl = match[3]

    if (markdownUrl) {
      if (isApprovedUrl(markdownUrl)) {
        nodes.push(
          <a
            key={`link-${key++}`}
            className="i2v-chat__link"
            href={markdownUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {markdownLabel}
          </a>,
        )
      } else {
        nodes.push(match[0])
      }
    } else if (bareUrl) {
      const { url, trailing } = splitTrailingPunctuation(bareUrl)
      if (isApprovedUrl(url)) {
        nodes.push(
          <a
            key={`link-${key++}`}
            className="i2v-chat__link"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {url}
          </a>,
        )
      } else {
        nodes.push(url)
      }
      if (trailing) {
        nodes.push(trailing)
      }
    }

    lastIndex = index + match[0].length
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }

  return nodes
}

export function ChatMessage({ message }) {
  const {
    role = 'assistant',
    content = '',
    pending = false,
    streaming = false,
    incomplete = false,
  } = message || {}

  const isUser = role === 'user'
  const visibleContent = isUser ? content : stripCitationArtifacts(content)
  const hasText = typeof visibleContent === 'string' && visibleContent.length > 0
  const roleClass = isUser ? 'user' : 'assistant'
  const stateClasses = [
    pending ? 'is-pending' : '',
    streaming ? 'is-streaming' : '',
    incomplete ? 'is-incomplete' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={`i2v-chat__row i2v-chat__row--${roleClass}`}
      data-role={roleClass}
    >
      <div
        className={`i2v-chat__bubble i2v-chat__bubble--${roleClass}${stateClasses ? ` ${stateClasses}` : ''}`}
      >
        {pending ? <TypingIndicator /> : null}
        {hasText ? (
          <span className="i2v-chat__text">
            {renderMessageContent(visibleContent)}
          </span>
        ) : null}
        {streaming && hasText ? (
          <span className="i2v-chat__caret" aria-hidden="true" />
        ) : null}
        {incomplete ? (
          <span className="i2v-chat__incomplete">Reply interrupted</span>
        ) : null}
      </div>
    </div>
  )
}
