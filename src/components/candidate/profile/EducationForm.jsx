import { Input } from '../../ui'

export function EducationForm({ values, errors, onChange }) {
  return (
    <div className="candidate-form-grid">
      <Input
        id="profile-qualification"
        name="qualification"
        label="Qualification"
        placeholder="e.g. Bachelor of Science"
        value={values.qualification}
        onChange={onChange}
        error={errors.qualification}
        required
      />

      <Input
        id="profile-institution"
        name="institution"
        label="Institution"
        placeholder="College or university"
        value={values.institution}
        onChange={onChange}
        error={errors.institution}
        required
      />

      <Input
        id="profile-specialization"
        name="specialization"
        label="Specialization"
        placeholder="e.g. Agriculture"
        value={values.specialization}
        onChange={onChange}
        error={errors.specialization}
      />

      <Input
        id="profile-passing-year"
        name="passingYear"
        label="Passing year"
        placeholder="YYYY"
        inputMode="numeric"
        maxLength={4}
        value={values.passingYear}
        onChange={onChange}
        error={errors.passingYear}
        required
      />

      <Input
        id="profile-grade"
        name="grade"
        label="Grade / percentage"
        placeholder="e.g. 8.2 CGPA or 82%"
        value={values.grade}
        onChange={onChange}
        error={errors.grade}
      />
    </div>
  )
}
