@echo off
REM Script de Prueba Rápida de Endpoints (Windows)
REM Asegúrate de que el servidor esté corriendo en http://localhost:3000

setlocal enabledelayedexpansion

set BASE_URL=http://localhost:3000/api
set ADMIN_EMAIL=admin@isotopos.com
set ADMIN_PASSWORD=Admin123!

echo.
echo ========================================
echo 🧪 Script de Prueba - Backend Isótopos
echo ========================================
echo.

echo 1️⃣  Login (obtener token)...
echo ----------------------------

REM Login
curl -s -X POST "%BASE_URL%/auth/login" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"%ADMIN_EMAIL%\",\"password\":\"%ADMIN_PASSWORD%\"}" > temp_login.json

REM Extraer token (requiere jq o parseo manual)
echo Token obtenido (ver temp_login.json para detalles)
echo.

REM Leer token del archivo (asumiendo formato JSON simple)
for /f "tokens=2 delims=:," %%a in ('findstr /R "\"token\"" temp_login.json') do (
  set TOKEN=%%a
  set TOKEN=!TOKEN:"=!
  set TOKEN=!TOKEN: =!
)

if "!TOKEN!"=="" (
  echo ❌ Error: No se pudo obtener el token
  echo Respuesta del servidor:
  type temp_login.json
  del temp_login.json
  exit /b 1
)

echo ✅ Token obtenido exitosamente
echo Token: !TOKEN:~0,50!...
echo.

echo 2️⃣  Dashboard - Estadísticas
echo ----------------------------
curl -s -X GET "%BASE_URL%/dashboard/stats" ^
  -H "Authorization: Bearer !TOKEN!"
echo.
echo.

echo 3️⃣  Dashboard - Actividad Reciente
echo -----------------------------------
curl -s -X GET "%BASE_URL%/dashboard/activity" ^
  -H "Authorization: Bearer !TOKEN!"
echo.
echo.

echo 4️⃣  Dashboard - Gráfico de Pagos
echo --------------------------------
curl -s -X GET "%BASE_URL%/dashboard/payments-chart" ^
  -H "Authorization: Bearer !TOKEN!"
echo.
echo.

echo 5️⃣  Eventos - Listar
echo -------------------
curl -s -X GET "%BASE_URL%/events" ^
  -H "Authorization: Bearer !TOKEN!"
echo.
echo.

echo 6️⃣  Eventos - Crear
echo ------------------
curl -s -X POST "%BASE_URL%/events" ^
  -H "Authorization: Bearer !TOKEN!" ^
  -H "Content-Type: application/json" ^
  -d "{\"event_type\":\"entrenamiento\",\"title\":\"Test Entrenamiento\",\"event_date\":\"2026-12-31\",\"event_time\":\"20:00\",\"location\":\"Cancha de Prueba\",\"notes\":\"Creado por script de prueba\"}"
echo.
echo.

echo 7️⃣  Jugadores - Listar (Admin)
echo -----------------------------
curl -s -X GET "%BASE_URL%/players" ^
  -H "Authorization: Bearer !TOKEN!"
echo.
echo.

echo ========================================
echo ✅ Pruebas completadas
echo.
echo 📋 Endpoints probados:
echo    - POST /api/auth/login
echo    - GET  /api/dashboard/stats
echo    - GET  /api/dashboard/activity
echo    - GET  /api/dashboard/payments-chart
echo    - GET  /api/events
echo    - POST /api/events
echo    - GET  /api/players
echo.
echo ⚠️  Nota: Los endpoints de jugador (/api/players/me/*)
echo    requieren un token de usuario con rol 'player'.
echo.
echo Para probar manualmente usa:
echo set TOKEN=!TOKEN!
echo curl -H "Authorization: Bearer !TOKEN!" %BASE_URL%/dashboard/stats
echo.

REM Limpiar archivo temporal
del temp_login.json

pause
