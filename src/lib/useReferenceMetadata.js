import { useEffect } from 'react'

const defaultTitle = 'I2V Consultancy | From Idea to Value'
const defaultDescription =
  'I2V Consultancy helps agri-businesses turn strategy into measurable growth through field execution, digital transformation, staffing, capability building and drone-enabled services.'

export function useReferenceMetadata({
  title = defaultTitle,
  description = defaultDescription,
} = {}) {
  useEffect(() => {
    const previousTitle = document.title
    const descriptionElement = document.querySelector('meta[name="description"]')
    const previousDescription =
      descriptionElement?.getAttribute('content') ?? null
    let themeColor = document.querySelector('meta[name="theme-color"]')
    const previousThemeColor = themeColor?.getAttribute('content') ?? null

    document.title = title
    descriptionElement?.setAttribute('content', description)

    if (!themeColor) {
      themeColor = document.createElement('meta')
      themeColor.setAttribute('name', 'theme-color')
      document.head.appendChild(themeColor)
    }

    themeColor.setAttribute('content', '#090b0d')

    return () => {
      document.title = previousTitle
      if (descriptionElement && previousDescription !== null) {
        descriptionElement.setAttribute('content', previousDescription)
      }
      if (previousThemeColor !== null) {
        themeColor?.setAttribute('content', previousThemeColor)
      } else {
        themeColor?.remove()
      }
    }
  }, [description, title])
}
