const env = import.meta.env || {}

/**
 * Parse VITE_CHATBOT_API_URL into a usable API base.
 * Supports an absolute http(s) origin or a root-relative path for a same-origin
 * proxy. A blank/invalid value leaves the assistant explicitly unconfigured;
 * no production URL is assumed.
 */
export function parseChatbotApiUrl(value) {
  const trimmed = typeof value === 'string' ? value.trim() : ''

  if (!trimmed) {
    return { apiBaseUrl: '', isConfigured: false }
  }

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) {
      return { apiBaseUrl: '', isConfigured: false }
    }

    return {
      apiBaseUrl: trimmed.replace(/\/+$/, ''),
      isConfigured: true,
    }
  }

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { apiBaseUrl: '', isConfigured: false }
    }

    return {
      apiBaseUrl: parsed.toString().replace(/\/+$/, ''),
      isConfigured: true,
    }
  } catch {
    return { apiBaseUrl: '', isConfigured: false }
  }
}

const rawApiUrl =
  typeof env.VITE_CHATBOT_API_URL === 'string' ? env.VITE_CHATBOT_API_URL : ''

const chatbotConfig = parseChatbotApiUrl(rawApiUrl)

export const CHATBOT_API_URL = chatbotConfig.apiBaseUrl
export const IS_CHATBOT_CONFIGURED = chatbotConfig.isConfigured
