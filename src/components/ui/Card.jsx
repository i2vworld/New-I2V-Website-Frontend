export function Card({
  as: Component = 'div',
  padded = false,
  interactive = false,
  className = '',
  ...props
}) {
  const classes = [
    'card',
    padded ? 'card--padded' : '',
    interactive ? 'card--interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return <Component className={classes} {...props} />
}
