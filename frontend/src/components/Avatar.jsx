import './Avatar.css'

/**
 * Componente Avatar para fotos de usuario
 * @param {string} src - URL de la imagen
 * @param {string} alt - Texto alternativo
 * @param {string} name - Nombre completo para iniciales
 * @param {string} size - sm, md, lg, xl
 */
export default function Avatar({ 
  src, 
  alt = '', 
  name = '',
  size = 'md',
  className = '' 
}) {
  // Obtener iniciales del nombre
  const getInitials = (fullName) => {
    if (!fullName) return '?'
    const parts = fullName.trim().split(' ')
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    }
    return fullName.substring(0, 2).toUpperCase()
  }

  const classes = [
    'avatar',
    `avatar-${size}`,
    className
  ].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      {src ? (
        <img src={src} alt={alt || name} className="avatar-image" />
      ) : (
        <span className="avatar-initials">{getInitials(name)}</span>
      )}
    </div>
  )
}
