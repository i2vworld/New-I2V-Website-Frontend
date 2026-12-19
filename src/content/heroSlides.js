import transformationFramework from '../assets/homepage/transformation-framework.webp'
import AgriCollab from '../assets/homepage/AgriCollab.webp'
import agriTeam from '../assets/homepage/agriTeam.webp'
import collabTeam from '../assets/homepage/collabTeam.webp'
import dron from '../assets/homepage/dron.webp'
import i2vTeam from '../assets/homepage/i2vTeam.webp'

/**
 * The framework must always be the first slide. The field images follow in
 * the approved order, with i2vTeam added as the final slide. No slide is
 * remembered between visits.
 */
const heroImages = [
  transformationFramework,
  AgriCollab,
  agriTeam,
  collabTeam,
  dron,
  i2vTeam,
]

const photoEdgeMask =
  'linear-gradient(90deg, transparent 0%, #000 26%, #000 98%, transparent 100%)'
const photoVerticalMask =
  'linear-gradient(180deg, transparent 0%, #000 32%, #000 76%, transparent 100%)'
const teamEdgeMask =
  'linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%)'
const teamVerticalMask =
  'linear-gradient(180deg, transparent 0%, transparent 8%, #000 10%, #000 84%, transparent 94%)'

export const heroTextSets = {
  pillars: {
    id: 'pillars',
    label: 'THE THREE PILLARS',
    headline: [
      { text: 'TRANSFORM ' },
      { text: 'STRATEGY', emphasis: true },
      { text: ' INTO SUSTAINABLE BUSINESS GROWTH.' },
    ],
    description:
      'Go-to-Market Strategy and Digital Transformation Consulting that turn market opportunities into measurable results.',
    supporting: '',
    compact: true,
  },
  impact: {
    id: 'impact',
    label: 'LASTING IMPACT',
    headline: [
      { text: 'FROM PLANS TO POWERFUL ' },
      { text: 'ON-THE-GROUND', nowrap: true },
      { text: ' ' },
      { text: 'EXECUTION.', emphasis: true },
    ],
    description:
      'End-to-end Staffing, Capability Training, ATL/BTL Activations, and Drone Services that deliver impact at scale.',
    supporting: '',
    compact: true,
  },
  idea: {
    id: 'idea',
    label: 'I2V CONSULTANCY \u00B7 STRATEGY TO EXECUTION',
    headline: [
      { text: 'FROM IDEA', break: true },
      { text: 'TO ' },
      { text: 'VALUE.', emphasis: true },
    ],
    description:
      'Where Product, Process, and People power sustainable growth.',
    supporting:
      'Your Vision. Our Partnership. Measurable Progress.',
    compact: false,
  },
}

/**
 * Six existing images, with the three approved text groups repeating in pairs:
 * slides 1–2 = Group 1, slides 3–4 = Group 2, slides 5–6 = Group 3.
 */
export const heroSlides = [
  {
    id: 'transformation-framework',
    src: heroImages[0],
    textSet: 'pillars',
    alt: 'I2V integrated transformation framework connecting Product, People and Process from boardroom strategy to field execution',
    kind: 'framework',
    objectFit: 'contain',
    objectPosition: 'center',
    ambientOpacity: 0.14,
  },
  {
    id: 'agri-collab',
    src: heroImages[1],
    textSet: 'pillars',
    alt: 'Farmer and professional collaborating in an agricultural field',
    kind: 'photo',
    objectFit: 'cover',
    objectPosition: '68% center',
    mobileObjectPosition: '72% center',
    ambientOpacity: 0.42,
    maskMode: 'alpha, alpha',
    maskComposite: 'intersect',
    webkitMaskComposite: 'source-in',
    maskImage: photoEdgeMask,
    edgeMask: photoVerticalMask,
  },
  {
    id: 'agri-team',
    src: heroImages[2],
    textSet: 'impact',
    alt: 'Agricultural field team working with farmers',
    kind: 'photo',
    objectFit: 'cover',
    objectPosition: '76% center',
    mobileObjectPosition: '80% center',
    ambientOpacity: 0.42,
    maskMode: 'alpha, alpha',
    maskComposite: 'intersect',
    webkitMaskComposite: 'source-in',
    maskImage: photoEdgeMask,
    edgeMask: photoVerticalMask,
  },
  {
    id: 'collab-team',
    src: heroImages[3],
    textSet: 'impact',
    alt: 'Farmer and corporate team reviewing a field plan',
    kind: 'photo',
    objectFit: 'cover',
    objectPosition: '84% center',
    mobileObjectPosition: '86% center',
    ambientOpacity: 0.42,
    maskMode: 'alpha, alpha',
    maskComposite: 'intersect',
    webkitMaskComposite: 'source-in',
    maskImage: photoEdgeMask,
    edgeMask: photoVerticalMask,
  },
  {
    id: 'drone',
    src: heroImages[4],
    textSet: 'idea',
    alt: 'Agricultural drone spraying a crop field',
    kind: 'photo',
    objectFit: 'cover',
    objectPosition: '92% center',
    mobileObjectPosition: '92% center',
    ambientOpacity: 0.42,
    maskMode: 'alpha, alpha',
    maskComposite: 'intersect',
    webkitMaskComposite: 'source-in',
    maskImage: photoEdgeMask,
    edgeMask: photoVerticalMask,
  },
  {
    id: 'i2v-team',
    src: heroImages[5],
    textSet: 'idea',
    alt: 'I2V team including farmers, field specialists and corporate professionals',
    kind: 'photo',
    objectFit: 'contain',
    objectPosition: 'center',
    mobileObjectPosition: 'center',
    ambientOpacity: 0,
    showGrade: false,
    maskMode: 'alpha, alpha',
    maskComposite: 'intersect',
    webkitMaskComposite: 'source-in',
    maskImage: teamEdgeMask,
    edgeMask: teamVerticalMask,
  },
]
