import { genderOptions } from '../../../content/candidateProfile'
import { Input, Select, Textarea } from '../../ui'

export function PersonalInfoForm({ values, errors, onChange }) {
  return (
    <div className="candidate-form-grid">
      <Input
        id="profile-full-name"
        name="fullName"
        label="Full name"
        placeholder="Your full name"
        autoComplete="name"
        value={values.fullName}
        onChange={onChange}
        error={errors.fullName}
        required
      />

      <Input
        id="profile-email"
        name="email"
        type="email"
        label="Email address"
        placeholder="you@example.com"
        autoComplete="email"
        value={values.email}
        onChange={onChange}
        error={errors.email}
        required
      />

      <Input
        id="profile-mobile"
        name="mobile"
        type="tel"
        label="Mobile number"
        placeholder="+91 98765 43210"
        autoComplete="tel"
        value={values.mobile}
        onChange={onChange}
        error={errors.mobile}
        required
      />

      <Input
        id="profile-dob"
        name="dateOfBirth"
        type="date"
        label="Date of birth"
        value={values.dateOfBirth}
        onChange={onChange}
        error={errors.dateOfBirth}
        required
      />

      <Select
        id="profile-gender"
        name="gender"
        label="Gender"
        placeholder="Select gender"
        options={genderOptions}
        value={values.gender}
        onChange={onChange}
        error={errors.gender}
      />

      <Textarea
        id="profile-address"
        name="address"
        label="Current address"
        placeholder="Your current address"
        autoComplete="street-address"
        value={values.address}
        onChange={onChange}
        error={errors.address}
        rows={3}
        className="candidate-form-grid__full"
      />

      <Input
        id="profile-city"
        name="city"
        label="City"
        autoComplete="address-level2"
        value={values.city}
        onChange={onChange}
        error={errors.city}
      />

      <Input
        id="profile-state"
        name="state"
        label="State"
        autoComplete="address-level1"
        value={values.state}
        onChange={onChange}
        error={errors.state}
      />

      <Input
        id="profile-postal-code"
        name="postalCode"
        label="Postal code"
        autoComplete="postal-code"
        value={values.postalCode}
        onChange={onChange}
        error={errors.postalCode}
      />
    </div>
  )
}
