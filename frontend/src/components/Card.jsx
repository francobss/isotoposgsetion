import './Card.css'

/**
 * Componente Card reutilizable
 * @param {string} title - Título de la card
 * @param {ReactNode} actions - Botones o acciones en el header
 * @param {boolean} noPadding - Elimina el padding del contenido
 * @param {string} className - Clases adicionales
 */
export default function Card({ 
  title, 
  actions, 
  children, 
  noPadding = false,
  className = '' 
}) {
  return (
    <div className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-header">
          {title && <h3 className="card-title">{title}</h3>}
          {actions && <div className="card-actions">{actions}</div>}
        </div>
      )}
      <div className={`card-content ${noPadding ? 'no-padding' : ''}`}>
        {children}
      </div>
    </div>
  )
}
