import {
  employmentTypeOptions,
  experienceTypeOptions,
  genderOptions,
} from '../../../content/candidateProfile'
import { candidateApplicationsContent } from '../../../content/candidateApplications'

const { summary } = candidateApplicationsContent

function displayValue(value) {
  return typeof value === 'string' && value.trim()
    ? value
    : summary.notProvided
}

function optionLabel(options, value) {
  return (
    options.find((option) => option.value === value)?.label ??
    summary.notProvided
  )
}

function SummaryList({ items }) {
  return (
    <dl className="candidate-application-summary__list">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{displayValue(item.value)}</dd>
        </div>
      ))}
    </dl>
  )
}

function SummarySection({ title, children }) {
  return (
    <section className="candidate-application-summary__section">
      <h3>{title}</h3>
      {children}
    </section>
  )
}

export function ApplicationProfileSummary({ profile }) {
  const { personal, education, experience, skills } = profile

  return (
    <div className="candidate-application-summary">
      <SummarySection title={summary.personalTitle}>
        <SummaryList
          items={[
            { label: 'Full name', value: personal.fullName },
            { label: 'Email', value: personal.email },
            { label: 'Mobile', value: personal.mobile },
            { label: 'City', value: personal.city },
            { label: 'State', value: personal.state },
            { label: 'Gender', value: optionLabel(genderOptions, personal.gender) },
          ]}
        />
      </SummarySection>

      <SummarySection title={summary.educationTitle}>
        <SummaryList
          items={[
            { label: 'Qualification', value: education.qualification },
            { label: 'Institution', value: education.institution },
            { label: 'Specialization', value: education.specialization },
            { label: 'Passing year', value: education.passingYear },
            { label: 'Grade / percentage', value: education.grade },
          ]}
        />
      </SummarySection>

      <SummarySection title={summary.experienceTitle}>
        <SummaryList
          items={[
            {
              label: 'Experience level',
              value: optionLabel(experienceTypeOptions, experience.type),
            },
            ...(experience.type === 'experienced'
              ? [
                  { label: 'Organization', value: experience.organization },
                  { label: 'Designation', value: experience.designation },
                  {
                    label: 'Employment type',
                    value: optionLabel(
                      employmentTypeOptions,
                      experience.employmentType,
                    ),
                  },
                  { label: 'Start date', value: experience.startDate },
                  { label: 'End date', value: experience.endDate },
                ]
              : []),
          ]}
        />
      </SummarySection>

      <SummarySection title={summary.skillsTitle}>
        {skills.items.length > 0 ? (
          <ul
            className="candidate-application-summary__skills"
            aria-label="Skills"
          >
            {skills.items.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        ) : (
          <p className="candidate-application-summary__empty">
            {summary.noSkills}
          </p>
        )}

        <dl className="candidate-application-summary__list">
          <div>
            <dt>Professional summary</dt>
            <dd>{displayValue(skills.summary)}</dd>
          </div>
        </dl>
      </SummarySection>
    </div>
  )
}
