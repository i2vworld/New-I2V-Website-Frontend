import { heroSlides } from './heroSlides'

/**
 * The five-person i2vTeam photograph is the homepage hero image. It is kept
 * exclusively on the homepage and is intentionally excluded from all internal
 * page galleries and service visuals.
 */
const homepageOnlyImages = new Set(['i2v-team'])

const galleryCategories = {
  'agri-collab': 'Collaboration',
  'agri-team': 'Field Operations',
  'collab-team': 'Teams',
  drone: 'Technology',
}

export const galleryImages = heroSlides
  .filter(
    (slide) =>
      slide.kind === 'photo' && !homepageOnlyImages.has(slide.id),
  )
  .map((slide) => ({
    id: slide.id,
    src: slide.src,
    alt: slide.alt,
    category: galleryCategories[slide.id] ?? 'Field Operations',
  }))

const slideById = (id) => heroSlides.find((slide) => slide.id === id)?.src

export const frameworkImage = slideById('transformation-framework')

/**
 * Approved team photography for the Careers hero. This is intentionally not
 * the five-person homepage hero photograph.
 */
export const careersHeroImage = slideById('agri-team')

/**
 * Life at i2v gallery excludes the Careers hero photograph so the same image
 * is not repeated on the page.
 */
export const careersLifeImages = galleryImages.filter(
  (image) => image.id !== 'agri-team',
)

/**
 * Service visuals use the approved field photographs. The ATL/BTL service uses
 * a typographic panel instead of repeating the homepage team photograph.
 */
export const serviceImages = {
  'go-to-market-strategy': slideById('agri-collab'),
  'digital-transformation': slideById('transformation-framework'),
  'staffing-and-managed-field-services': slideById('agri-team'),
  'capability-building': slideById('collab-team'),
  'atl-btl-and-farmer-engagement': null,
  'drone-enabled-agricultural-services': slideById('drone'),
}
