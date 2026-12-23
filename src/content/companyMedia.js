import { heroSlides } from './heroSlides'
import farmerProductDemonstration from '../assets/about/gallery/farmer-product-demonstration.png'
import farmerProductShowcase from '../assets/about/gallery/farmer-product-showcase.png'
import farmerFieldMeeting from '../assets/about/gallery/farmer-field-meeting.png'
import mulchedFieldDemonstration from '../assets/about/gallery/mulched-field-demonstration.png'
import agriInputRetailerCounter from '../assets/about/gallery/agri-input-retailer-counter.png'
import retailStoreCustomerEngagement from '../assets/about/gallery/retail-store-customer-engagement.png'
import villageFarmerAwarenessSession from '../assets/about/gallery/village-farmer-awareness-session.png'
import fieldTeamPlanningMeeting from '../assets/about/gallery/field-team-planning-meeting.png'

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

/**
 * About Us gallery: the existing field photographs plus the approved
 * "Enhanced" field, farmer-engagement, retail and team photographs. Kept
 * separate from galleryImages so the Careers "Life at i2v" gallery is
 * unchanged.
 */
export const aboutGalleryImages = [
  ...galleryImages,
  {
    id: 'farmer-product-demonstration',
    src: farmerProductDemonstration,
    alt: 'Farmers and field team reviewing crop product information in a field',
    category: 'Field Operations',
  },
  {
    id: 'farmer-product-showcase',
    src: farmerProductShowcase,
    alt: 'Farmer displaying crop products in a field',
    category: 'Field Operations',
  },
  {
    id: 'farmer-field-meeting',
    src: farmerFieldMeeting,
    alt: 'Group of farmers gathered for a field meeting',
    category: 'Farmer Engagement',
  },
  {
    id: 'mulched-field-demonstration',
    src: mulchedFieldDemonstration,
    alt: 'Field team member at a mulched crop demonstration plot',
    category: 'Field Operations',
  },
  {
    id: 'agri-input-retailer-counter',
    src: agriInputRetailerCounter,
    alt: 'Agri-input retailer counter with staff reviewing product stock and records',
    category: 'Retail & Channel',
  },
  {
    id: 'retail-store-customer-engagement',
    src: retailStoreCustomerEngagement,
    alt: 'Farmers and retailer staff at an agri-input store counter',
    category: 'Retail & Channel',
  },
  {
    id: 'village-farmer-awareness-session',
    src: villageFarmerAwarenessSession,
    alt: 'Village awareness session with a presenter and seated farmers',
    category: 'Farmer Engagement',
  },
  {
    id: 'field-team-planning-meeting',
    src: fieldTeamPlanningMeeting,
    alt: 'I2V team and field staff in an indoor planning meeting',
    category: 'Teams',
  },
]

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
