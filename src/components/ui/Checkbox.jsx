import { useId } from 'react'

export function Checkbox({
  label,
  hint,
  error,
  id,
  required,
  className = '',
  ...props
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={['checkbox-field', className].filter(Boolean).join(' ')}>
      <div className="checkbox-field__row">
        <input
          id={inputId}
          type="checkbox"
          className="checkbox-field__input"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          required={required}
          {...props}
        />

        <label className="checkbox-field__label" htmlFor={inputId}>
          {label}
          {required ? <span aria-hidden="true"> *</span> : null}
        </label>
      </div>

      {hint ? (
        <p className="checkbox-field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}

      {error ? (
        <p className="checkbox-field__error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  )
}
