# Sistema de Diseño - Isótopos FC

## 🎨 Paleta de Colores

### Colores Principales (Vino Tinto)
- `--burgundy-darkest`: #6B0F1A - Headers oscuros
- `--burgundy-dark`: #8B1538 - Color principal oscuro
- `--burgundy`: #A91D3A - **Color principal del equipo**
- `--burgundy-light`: #C73659 - Hover states
- `--burgundy-lightest`: #FFE5EA - Backgrounds sutiles

### Colores Neutros
- `--white`: #FFFFFF
- `--gray-50` a `--gray-900`: Escala de grises completa

### Colores de Estado
- `--success`: #10B981 (verde)
- `--warning`: #F59E0B (ámbar)
- `--error`: #EF4444 (rojo)
- `--info`: #3B82F6 (azul)

### Colores Especiales
- `--gold`: #D4AF37 - Para badges especiales

## 📦 Componentes Disponibles

### Button
```jsx
<Button variant="primary" size="md" loading={false} icon={<Icon />}>
  Texto del botón
</Button>
```

**Variantes**: `primary`, `secondary`, `outline`, `ghost`
**Tamaños**: `sm`, `md`, `lg`

### Card
```jsx
<Card title="Título" actions={<Button>Acción</Button>}>
  Contenido de la card
</Card>
```

### Badge
```jsx
<Badge variant="success" size="md">
  Etiqueta
</Badge>
```

**Variantes**: `success`, `warning`, `error`, `info`, `burgundy`, `gold`
**Tamaños**: `sm`, `md`

### StatCard
```jsx
<StatCard
  title="Total Jugadores"
  value="25"
  icon={<Users />}
  trend={5.2}
  color="burgundy"
  subtitle="Activos en el equipo"
/>
```

**Colores**: `burgundy`, `success`, `warning`, `error`, `info`

### Avatar
```jsx
<Avatar name="Juan Pérez" size="md" src="/foto.jpg" />
```

**Tamaños**: `sm`, `md`, `lg`, `xl`

## 🎯 Layout

### Estructura
```
app-container
├── Navbar (fixed top)
└── app-body
    ├── Sidebar (fixed left)
    └── main-content
```

### Navbar
- Height: 64px
- Sticky top
- Incluye: Logo, Search, Notifications, User menu

### Sidebar
- Width: 280px (desktop)
- Colapsable en tablet/mobile
- Navegación con iconos
- Active state con border izquierdo vino tinto

## 📱 Responsive Breakpoints

- **Mobile**: 320px - 767px
- **Tablet**: 768px - 1023px
- **Desktop**: 1024px+
- **Large**: 1280px+
- **XL**: 1536px+

## 🔧 Variables CSS

Todas las variables están definidas en `variables.css`:

- **Espaciado**: Sistema de 8pt grid (`--space-1` a `--space-24`)
- **Tipografía**: Inter (body), Poppins (headings)
- **Sombras**: `--shadow-xs` a `--shadow-2xl`
- **Border Radius**: `--radius-sm` a `--radius-2xl`
- **Transiciones**: `--transition-fast`, `--transition-base`, `--transition-slow`

## 🎨 Uso de Colores

### Botones y CTAs
- Primario: Vino tinto (`--burgundy`)
- Secundario: Blanco con borde vino tinto
- Destructivo: Rojo (`--error`)

### Fondos
- Aplicación: `--gray-50`
- Cards: `--white`
- Hover: `--gray-100`

### Texto
- Principal: `--gray-900`
- Secundario: `--gray-500`
- En vino tinto: `--white`

## 📐 Espaciado

Usa el sistema de 8pt grid:
- **Espacios pequeños**: `--space-1` (4px) a `--space-3` (12px)
- **Espacios medianos**: `--space-4` (16px) a `--space-6` (24px)
- **Espacios grandes**: `--space-8` (32px) a `--space-12` (48px)

## ✨ Animaciones

Todas las transiciones usan `cubic-bezier(0.4, 0, 0.2, 1)`:
- **Fast**: 150ms - Hover simple
- **Base**: 200ms - Hover con transform
- **Slow**: 300ms - Modales, dropdowns

## 🚀 Mejores Prácticas

1. **Siempre usa las variables CSS** en lugar de valores hardcoded
2. **Mobile-first**: Diseña primero para mobile
3. **Accesibilidad**: Usa labels, ARIA cuando sea necesario
4. **Consistencia**: Usa los componentes reutilizables
5. **Performance**: Lazy load, optimiza imágenes

## 📚 Iconos

Usamos **Lucide React** para todos los iconos:

```jsx
import { Home, Users, DollarSign, Calendar } from 'lucide-react'

<Home size={20} />
```

Tamaños comunes:
- Small: 16px
- Medium: 20px
- Large: 24px

## 🎯 Ejemplos de Uso

### Grid de Stats
```jsx
<div className="grid grid-cols-4">
  <StatCard {...props} />
  <StatCard {...props} />
  <StatCard {...props} />
  <StatCard {...props} />
</div>
```

### Formulario
```jsx
<div className="form-group">
  <label className="form-label">Email</label>
  <input className="form-input" type="email" />
</div>
```

### Lista de actividad
```jsx
<div className="activity-feed">
  {items.map(item => (
    <div className="activity-item">
      <div className="activity-content">...</div>
      <Badge variant="success">tag</Badge>
    </div>
  ))}
</div>
```
