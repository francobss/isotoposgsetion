import './Badge.css'

/**
 * Componente Badge para estados y etiquetas
 * @param {string} variant - success, warning, error, info, burgundy, gold
 * @param {string} size - sm, md
 */
export default function Badge({ 
  children, 
  variant = 'burgundy', 
  size = 'md',
  className = '' 
}) {
  const classes = [
    'badge',
    `badge-${variant}`,
    `badge-${size}`,
    className
  ].filter(Boolean).join(' ')

  return (
    <span className={classes}>
      {children}
    </span>
  )
}
