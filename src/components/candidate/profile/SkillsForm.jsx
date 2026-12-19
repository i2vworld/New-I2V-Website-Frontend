import { useState } from 'react'
import { Button, Input, Textarea } from '../../ui'

export function SkillsForm({
  values,
  onAddSkill,
  onRemoveSkill,
  onSummaryChange,
}) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')

  const addSkill = () => {
    const skill = draft.trim()

    if (!skill) {
      setError('Enter a skill before adding.')
      document.getElementById('profile-skill-input')?.focus()
      return
    }

    if (
      values.items.some(
        (item) => item.toLowerCase() === skill.toLowerCase(),
      )
    ) {
      setError('This skill has already been added.')
      document.getElementById('profile-skill-input')?.focus()
      return
    }

    onAddSkill(skill)
    setDraft('')
    setError('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      addSkill()
    }
  }

  return (
    <div className="candidate-profile__section">
      <div className="candidate-skill-entry">
        <Input
          id="profile-skill-input"
          name="skill"
          label="Skills"
          placeholder="Add a skill"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value)
            setError('')
          }}
          onKeyDown={handleKeyDown}
          hint="Add skills one at a time."
          error={error}
        />

        <Button type="button" variant="secondary" onClick={addSkill}>
          Add skill
        </Button>
      </div>

      {values.items.length > 0 ? (
        <ul className="candidate-skill-list" aria-label="Added skills">
          {values.items.map((skill, index) => (
            <li className="candidate-skill" key={skill}>
              <span>{skill}</span>
              <button
                type="button"
                className="candidate-skill__remove"
                aria-label={`Remove ${skill}`}
                onClick={() => onRemoveSkill(index)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="candidate-profile__hint">No skills added yet.</p>
      )}

      <Textarea
        id="profile-summary"
        name="summary"
        label="Professional summary"
        placeholder="A short summary of your experience and strengths"
        value={values.summary}
        onChange={onSummaryChange}
        rows={5}
        hint="Optional."
      />
    </div>
  )
}
