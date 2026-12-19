/**
 * Careers page content.
 *
 * Only verified company themes, approved photography and the public
 * application approach are described here. No vacancies, employee benefits,
 * salaries, testimonials or recruitment outcomes are invented.
 */

export const careersHero = {
  eyebrow: 'CAREERS AT i2v',
  titleLead: 'BUILD YOUR FUTURE',
  titleAccent: 'WITH i2v.',
  description:
    'Be part of a team transforming ideas into measurable impact through innovation, technology and execution.',
  primary: { label: 'Explore Opportunities', href: '#open-opportunities' },
  secondary: { label: 'Learn About Life at i2v', href: '#life-at-i2v' },
  facts: [
    ['2015', 'FOUNDED'],
    ['22', 'STATES OF EXECUTION'],
    ['1,000+', 'FIELD OFFICERS'],
  ],
}

export const careerReasons = [
  {
    number: '01',
    title: 'Own the outcome',
    description:
      'Work that stays connected from the market question through to field delivery, governance and course correction.',
  },
  {
    number: '02',
    title: 'Learn in the field',
    description:
      'Decisions grounded in market, customer, channel and execution reality rather than boardroom assumptions.',
  },
  {
    number: '03',
    title: 'Work across the system',
    description:
      'People, process, technology and data designed together so business intent survives the last mile.',
  },
  {
    number: '04',
    title: 'Technology with purpose',
    description:
      'Digital systems, dashboards and field intelligence that support better decisions on the ground.',
  },
  {
    number: '05',
    title: 'Collaborate across teams',
    description:
      'Consulting, capability and field operations working as one delivery team around the client agenda.',
  },
  {
    number: '06',
    title: 'See measurable impact',
    description:
      'Structured diagnosis, design, mobilisation, execution and improvement in every engagement.',
  },
]

export const careerLifePillars = [
  {
    title: 'People',
    description:
      'Capable field and market teams, supported with the technical, commercial and customer skills the work demands.',
  },
  {
    title: 'Process',
    description:
      'Structured diagnosis, design, mobilisation, execution and improvement rather than unstructured activity.',
  },
  {
    title: 'Technology',
    description:
      'Digital systems, dashboards and field intelligence that help teams make better decisions on the ground.',
  },
]

export const careerSteps = [
  {
    number: '01',
    title: 'Explore published roles',
    description:
      'Review the job and internship vacancies currently open at i2v.',
    href: '#open-opportunities',
    linkLabel: 'View open opportunities',
  },
  {
    number: '02',
    title: 'Review the role',
    description:
      'Read the description, responsibilities, qualifications, experience requirements and application deadline.',
    href: '#open-opportunities',
    linkLabel: 'Browse roles',
  },
  {
    number: '03',
    title: 'Prepare your application',
    description:
      'Have your resume and supporting information ready. No account or registration will be required.',
    href: '#how-to-apply',
    linkLabel: 'Application guidance',
  },
  {
    number: '04',
    title: 'Apply from the role',
    description:
      'Submit your application directly from the published role when the public application form is enabled.',
    href: null,
    linkLabel: null,
  },
]

export const careerChecklist = [
  'Full name and contact details',
  'Position applied for',
  'Resume / CV when the public application form is enabled',
  'Relevant experience and education',
  'Skills and additional information',
]

export const careerAreas = [
  'Go-to-market strategy',
  'Digital transformation',
  'Managed field services',
  'Capability building',
  'Farmer engagement',
  'Drone-enabled operations',
]

export const careersEmptyState = {
  eyebrow: 'OPEN OPPORTUNITIES',
  title: 'No published opportunities at this time.',
  description:
    'Published vacancies from the HRMS preview will appear here. Draft, archived and hidden vacancies are not shown, and closed vacancies remain visible without accepting new applications.',
  note:
    'Search, department, location and employment-type filters apply to published roles in this preview.',
  primary: { label: 'Contact i2v', to: '/contact' },
  secondary: { label: 'Explore services', to: '/services' },
}

export const careersFilteredEmpty = {
  title: 'No roles match your filters.',
  description:
    'Try a different keyword, department, location or employment type, or clear the filters to see every published role.',
}

export const careersFiltersNote =
  'Filters search the published vacancy preview source. Vacancies published from HRMS during this session appear here. No production vacancy API is connected.'

export const careersApplicationNote =
  'Applications open directly from published roles. Submission and document upload are preview-only until the public application API is connected.'

export const careersReasonsNote =
  'These themes describe the work environment at i2v. Employment terms and benefits are shared during the hiring process.'
