import rawServices from './premiumHomepageServices'

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const company = {
  name: 'i2v Consultancy Pvt Ltd',
  legalName: 'i2v Consultancy Pvt Ltd',
  positioning:
    'Enabling agri-businesses to unlock value through GTM strategies, digital innovation and disciplined field execution.',
  focus:
    'i2v works with agri-businesses, particularly agri-input and allied industries.',
  mission:
    'Build a smarter, connected, future-ready agricultural ecosystem.',
  intro:
    'From idea to value, we help agri-businesses make sharper market choices, build stronger execution capabilities and create measurable impact.',
  founded: '2015',
  phone: '+91 74165 53380',
  phoneHref: '+917416553380',
  whatsappUrl: 'https://wa.me/917416553380',
  email: 'digital@i2vworld.com',
  // Existing address retained from the current site; the supplied reference
  // did not provide a verified official address, so no new address is invented.
  address:
    'The Fountain Head, 101A, Chaitanya Enclave, Khajaguda, Hyderabad, Telangana 500104.',
  addressLines: [
    'The Fountain Head, 101A,',
    'Chaitanya Enclave, Khajaguda,',
    'Hyderabad, Telangana 500104.',
  ],
  socials: [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/company/i2v-consulting/',
    },
    { id: 'instagram', label: 'Instagram', url: null },
    {
      id: 'facebook',
      label: 'Facebook',
      url: 'https://www.facebook.com/share/195Yd2ZSgd/',
    },
    { id: 'youtube', label: 'YouTube', url: null },
  ],
}

export const serviceCategories = rawServices.map(
  ([number, title, summary, capabilities]) => ({
    id: slugify(title),
    number,
    title,
    summary,
    capabilities: capabilities.split(' • '),
  }),
)

export const companyValues = [
  'Deep agri-market experience',
  'Strategy-to-execution ownership',
  'Science of execution',
  'People, process and technology together',
  'Scale with field control',
  'A dependable delivery culture',
]

export const executionApproach = [
  ['01', 'Diagnose', 'Understand market, customer, channel and execution reality.'],
  ['02', 'Design', 'Define priorities, solutions, roles and success measures.'],
  ['03', 'Mobilise', 'Deploy people, capability, SOPs and technology.'],
  ['04', 'Execute', 'Run programmes with disciplined governance.'],
  ['05', 'Improve', 'Use field intelligence to correct course and scale.'],
]

export const clientInsights = [
  {
    tag: 'GO-TO-MARKET',
    title: 'From Market Potential to Market Performance',
    description:
      'Perspectives, frameworks and on-ground lessons for sharper market choices and stronger execution.',
  },
  {
    tag: 'FIELD EXECUTION',
    title: 'Why Last-Mile Visibility Is the Missing Link',
    description:
      'Perspectives, frameworks and on-ground lessons for sharper market choices and stronger execution.',
  },
  {
    tag: 'DIGITAL TRANSFORMATION',
    title: 'Start with Decisions, Not Tools',
    description:
      'Perspectives, frameworks and on-ground lessons for sharper market choices and stronger execution.',
  },
]
