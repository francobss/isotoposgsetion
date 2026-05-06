import './StatCard.css'

/**
 * Componente StatCard para métricas del dashboard
 * @param {string} title - Título de la métrica
 * @param {string|number} value - Valor principal
 * @param {ReactNode} icon - Ícono (lucide-react)
 * @param {number} trend - Porcentaje de cambio (+/-)
 * @param {string} color - burgundy, success, warning, error, info
 * @param {string} subtitle - Texto adicional
 */
export default function StatCard({ 
  title, 
  value, 
  icon, 
  trend, 
  color = 'burgundy',
  subtitle,
  className = '' 
}) {
  const trendPositive = trend > 0
  const trendNegative = trend < 0

  return (
    <div className={`stat-card ${className}`}>
      <div className="stat-card-header">
        <span className="stat-card-title">{title}</span>
        <div className={`stat-card-icon stat-card-icon-${color}`}>
          {icon}
        </div>
      </div>

      <div className="stat-card-body">
        <div className="stat-card-value">{value}</div>
        
        {trend !== undefined && trend !== null && (
          <div className={`stat-card-trend ${trendPositive ? 'trend-positive' : trendNegative ? 'trend-negative' : 'trend-neutral'}`}>
            {trendPositive ? '↑' : trendNegative ? '↓' : '−'} {Math.abs(trend)}%
          </div>
        )}

        {subtitle && (
          <div className="stat-card-subtitle">{subtitle}</div>
        )}
      </div>
    </div>
  )
}
