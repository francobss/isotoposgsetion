# Isótopos - Backend API

## Instalación

1. Instalar dependencias:
```powershell
cd backend
npm install
```

2. Configurar variables de entorno:
```powershell
cp .env.example .env
```

3. Editar `.env` con tus credenciales de MySQL y otros servicios.

4. Crear la base de datos:
```powershell
mysql -u root -p < ../database/schema.sql
```

5. Iniciar servidor de desarrollo:
```powershell
npm run dev
```

El servidor estará disponible en http://localhost:3000

## Endpoints disponibles

- `POST /api/auth/login` - Login
- `GET /api/dashboard/admin` - Dashboard admin
- `GET /api/players` - Lista de jugadores
- `GET /api/payments` - Lista de pagos

## Usuario inicial

- Email: admin@isotopos.com
- Password: Admin123!
