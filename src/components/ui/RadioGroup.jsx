import { useId } from 'react'

export function RadioGroup({
  legend,
  id,
  name,
  options = [],
  value,
  onChange,
  error,
  hint,
  required = false,
  className = '',
}) {
  const generatedId = useId()
  const baseId = id ?? generatedId
  const hintId = hint ? `${baseId}-hint` : undefined
  const errorId = error ? `${baseId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <fieldset
      className={['radio-group', className].filter(Boolean).join(' ')}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={describedBy}
    >
      <legend className="field__label">
        {legend}
        {required ? <span aria-hidden="true"> *</span> : null}
      </legend>

      <div className="radio-group__options">
        {options.map((option) => (
          <label className="radio-group__option" key={option.value}>
            <input
              id={`${baseId}-${option.value}`}
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              required={required}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>

      {hint ? (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}

      {error ? (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}
