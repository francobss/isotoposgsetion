import './Button.css'

/**
 * Componente Button reutilizable
 * @param {string} variant - primary, secondary, outline, ghost
 * @param {string} size - sm, md, lg
 * @param {boolean} loading - Muestra estado de carga
 * @param {boolean} disabled - Deshabilita el botón
 * @param {string} icon - Componente de ícono (lucide-react)
 * @param {boolean} fullWidth - Botón a ancho completo
 */
export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md',
  loading = false,
  disabled = false,
  icon = null,
  fullWidth = false,
  className = '',
  ...props 
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    fullWidth && 'btn-full-width',
    loading && 'btn-loading',
    className
  ].filter(Boolean).join(' ')

  return (
    <button 
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="btn-spinner">
          <svg className="spinner" viewBox="0 0 24 24">
            <circle 
              className="spinner-circle" 
              cx="12" 
              cy="12" 
              r="10" 
              fill="none" 
              strokeWidth="3"
            />
          </svg>
        </span>
      )}
      {icon && <span className="btn-icon">{icon}</span>}
      <span className="btn-content">{children}</span>
    </button>
  )
}
