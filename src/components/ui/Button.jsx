export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  block = false,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size === 'sm' ? 'btn--sm' : '',
    block ? 'btn--block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  if (Component === 'button') {
    return <button type={type} className={classes} {...props} />
  }

  return <Component className={classes} {...props} />
}
