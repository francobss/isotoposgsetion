import { useState } from 'react'
import Button from './Button'
import './PlayerForm.css'

/**
 * Formulario para crear/editar jugadores
 * @param {function} onSubmit - Callback al enviar el formulario
 * @param {function} onCancel - Callback al cancelar
 * @param {boolean} loading - Estado de carga
 * @param {object} initialData - Datos iniciales para edición (opcional)
 */
export default function PlayerForm({ onSubmit, onCancel, loading = false, initialData = null }) {
  const [formData, setFormData] = useState(initialData || {
    first_name: '',
    last_name: '',
    dni: '',
    phone: '',
    birth_date: '',
    position: '',
    jersey_number: ''
  })

  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    
    setFormData(prev => ({ 
      ...prev, 
      [name]: value 
    }))

    // Limpiar error del campo cuando el usuario empieza a escribir
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const validate = () => {
    const newErrors = {}

    // Campos requeridos
    if (!formData.first_name?.trim()) {
      newErrors.first_name = 'El nombre es requerido'
    }

    if (!formData.last_name?.trim()) {
      newErrors.last_name = 'El apellido es requerido'
    }

    if (!formData.dni?.trim()) {
      newErrors.dni = 'El DNI es requerido'
    } else if (formData.dni.length < 7) {
      newErrors.dni = 'DNI inválido (mínimo 7 dígitos)'
    }

    // Validación de número de camiseta
    if (formData.jersey_number) {
      const num = parseInt(formData.jersey_number)
      if (isNaN(num) || num < 1 || num > 99) {
        newErrors.jersey_number = 'Debe ser entre 1 y 99'
      }
    }

    // Validación de fecha de nacimiento (no puede ser futura)
    if (formData.birth_date) {
      const birthDate = new Date(formData.birth_date)
      const today = new Date()
      if (birthDate > today) {
        newErrors.birth_date = 'La fecha no puede ser futura'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (validate()) {
      // Limpiar campos vacíos antes de enviar
      const cleanData = Object.fromEntries(
        Object.entries(formData).filter(([_, value]) => value !== '')
      )
      onSubmit(cleanData)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="player-form">
      
      {/* Sección: Información Personal */}
      <div className="form-section">
        <h3 className="form-section-title">Información Personal</h3>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="first_name" className="form-label">
              Nombre <span className="required">*</span>
            </label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className={`form-input ${errors.first_name ? 'form-input-error' : ''}`}
              placeholder="Ej: Juan"
              disabled={loading}
            />
            {errors.first_name && (
              <span className="error-message">{errors.first_name}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="last_name" className="form-label">
              Apellido <span className="required">*</span>
            </label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              className={`form-input ${errors.last_name ? 'form-input-error' : ''}`}
              placeholder="Ej: Pérez"
              disabled={loading}
            />
            {errors.last_name && (
              <span className="error-message">{errors.last_name}</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="dni" className="form-label">
            DNI <span className="required">*</span>
          </label>
          <input
            type="text"
            id="dni"
            name="dni"
            value={formData.dni}
            onChange={handleChange}
            className={`form-input ${errors.dni ? 'form-input-error' : ''}`}
            placeholder="12345678"
            disabled={loading}
          />
          {errors.dni && (
            <span className="error-message">{errors.dni}</span>
          )}
          <small className="field-hint">
            Los últimos 4 dígitos se usarán como contraseña de acceso
          </small>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              Teléfono
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="form-input"
              placeholder="Ej: +1234567890"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="birth_date" className="form-label">
              Fecha de Nacimiento
            </label>
            <input
              type="date"
              id="birth_date"
              name="birth_date"
              value={formData.birth_date}
              onChange={handleChange}
              className={`form-input ${errors.birth_date ? 'form-input-error' : ''}`}
              disabled={loading}
            />
            {errors.birth_date && (
              <span className="error-message">{errors.birth_date}</span>
            )}
          </div>
        </div>
      </div>

      {/* Sección: Información Deportiva */}
      <div className="form-section">
        <h3 className="form-section-title">Información Deportiva</h3>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="position" className="form-label">
              Posición
            </label>
            <select
              id="position"
              name="position"
              value={formData.position}
              onChange={handleChange}
              className="form-input form-select"
              disabled={loading}
            >
              <option value="">Seleccionar...</option>
              <option value="arquero">Arquero</option>
              <option value="defensor">Defensor</option>
              <option value="mediocampista">Mediocampista</option>
              <option value="delantero">Delantero</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="jersey_number" className="form-label">
              Número de Camiseta
            </label>
            <input
              type="number"
              id="jersey_number"
              name="jersey_number"
              value={formData.jersey_number}
              onChange={handleChange}
              className={`form-input ${errors.jersey_number ? 'form-input-error' : ''}`}
              placeholder="1-99"
              min="1"
              max="99"
              disabled={loading}
            />
            {errors.jersey_number && (
              <span className="error-message">{errors.jersey_number}</span>
            )}
          </div>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="form-actions">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel}
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button 
          type="submit" 
          variant="primary"
          loading={loading}
        >
          {initialData ? 'Guardar Cambios' : 'Crear Jugador'}
        </Button>
      </div>
    </form>
  )
}
