import {
  employmentTypeOptions,
  experienceTypeOptions,
} from '../../../content/candidateProfile'
import { Input, RadioGroup, Select, Textarea } from '../../ui'

export function ExperienceForm({ values, errors, onChange }) {
  const isExperienced = values.type === 'experienced'

  return (
    <div className="candidate-profile__section">
      <RadioGroup
        id="profile-experience-type"
        legend="Experience level"
        name="type"
        options={experienceTypeOptions}
        value={values.type}
        onChange={onChange}
        error={errors.type}
        required
      />

      {isExperienced ? (
        <div className="candidate-form-grid">
          <Input
            id="profile-organization"
            name="organization"
            label="Organization"
            placeholder="Organization name"
            value={values.organization}
            onChange={onChange}
            error={errors.organization}
            required
          />

          <Input
            id="profile-designation"
            name="designation"
            label="Designation"
            placeholder="Job title"
            value={values.designation}
            onChange={onChange}
            error={errors.designation}
            required
          />

          <Select
            id="profile-employment-type"
            name="employmentType"
            label="Employment type"
            placeholder="Select employment type"
            options={employmentTypeOptions}
            value={values.employmentType}
            onChange={onChange}
            error={errors.employmentType}
            required
          />

          <Input
            id="profile-start-date"
            name="startDate"
            type="date"
            label="Start date"
            value={values.startDate}
            onChange={onChange}
            error={errors.startDate}
            required
          />

          <Input
            id="profile-end-date"
            name="endDate"
            type="date"
            label="End date"
            value={values.endDate}
            onChange={onChange}
            error={errors.endDate}
            hint="Leave blank if this is your current role."
          />

          <Textarea
            id="profile-responsibilities"
            name="responsibilities"
            label="Responsibilities"
            placeholder="Describe your main responsibilities"
            value={values.responsibilities}
            onChange={onChange}
            error={errors.responsibilities}
            rows={4}
            className="candidate-form-grid__full"
          />
        </div>
      ) : values.type === 'fresher' ? (
        <p className="candidate-profile__hint">
          No employment history is required for fresher profiles.
        </p>
      ) : null}
    </div>
  )
}
