#!/bin/bash

# Script de Prueba Rápida de Endpoints
# Asegúrate de que el servidor esté corriendo en http://localhost:3000

BASE_URL="http://localhost:3000/api"
ADMIN_EMAIL="admin@isotopos.com"
ADMIN_PASSWORD="Admin123!"

echo "🧪 Script de Prueba - Backend Isótopos"
echo "========================================"
echo ""

# Colores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para verificar respuesta
check_response() {
  if [ $1 -eq 200 ] || [ $1 -eq 201 ]; then
    echo -e "${GREEN}✓ PASS${NC} - Status: $1"
  else
    echo -e "${RED}✗ FAIL${NC} - Status: $1"
  fi
}

echo "1️⃣  Login (obtener token)..."
echo "----------------------------"

LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}")

HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$LOGIN_RESPONSE" | sed '$d')

check_response $HTTP_CODE

if [ $HTTP_CODE -eq 200 ]; then
  TOKEN=$(echo "$RESPONSE_BODY" | grep -o '"token":"[^"]*' | sed 's/"token":"//')
  echo -e "${GREEN}Token obtenido exitosamente${NC}"
  echo "Token: ${TOKEN:0:50}..."
else
  echo -e "${RED}Error en login. Verifica las credenciales.${NC}"
  echo "Respuesta: $RESPONSE_BODY"
  exit 1
fi

echo ""
echo "2️⃣  Dashboard - Estadísticas"
echo "----------------------------"
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/dashboard/stats" \
  -H "Authorization: Bearer $TOKEN")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_response $HTTP_CODE
echo "Respuesta: $(echo "$RESPONSE" | sed '$d' | head -c 200)..."

echo ""
echo "3️⃣  Dashboard - Actividad Reciente"
echo "-----------------------------------"
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/dashboard/activity" \
  -H "Authorization: Bearer $TOKEN")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_response $HTTP_CODE
echo "Respuesta: $(echo "$RESPONSE" | sed '$d' | head -c 200)..."

echo ""
echo "4️⃣  Dashboard - Gráfico de Pagos"
echo "--------------------------------"
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/dashboard/payments-chart" \
  -H "Authorization: Bearer $TOKEN")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_response $HTTP_CODE
echo "Respuesta: $(echo "$RESPONSE" | sed '$d' | head -c 200)..."

echo ""
echo "5️⃣  Eventos - Listar"
echo "-------------------"
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/events" \
  -H "Authorization: Bearer $TOKEN")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_response $HTTP_CODE
echo "Respuesta: $(echo "$RESPONSE" | sed '$d' | head -c 200)..."

echo ""
echo "6️⃣  Eventos - Crear"
echo "------------------"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/events" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "event_type": "entrenamiento",
    "title": "Test Entrenamiento",
    "event_date": "2026-12-31",
    "event_time": "20:00",
    "location": "Cancha de Prueba",
    "notes": "Creado por script de prueba"
  }')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_response $HTTP_CODE
echo "Respuesta: $(echo "$RESPONSE" | sed '$d' | head -c 200)..."

echo ""
echo "7️⃣  Jugadores - Listar (Admin)"
echo "-----------------------------"
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/players" \
  -H "Authorization: Bearer $TOKEN")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
check_response $HTTP_CODE
echo "Respuesta: $(echo "$RESPONSE" | sed '$d' | head -c 200)..."

echo ""
echo "========================================"
echo "✅ Pruebas completadas"
echo ""
echo "📋 Endpoints probados:"
echo "   - POST /api/auth/login"
echo "   - GET  /api/dashboard/stats"
echo "   - GET  /api/dashboard/activity"
echo "   - GET  /api/dashboard/payments-chart"
echo "   - GET  /api/events"
echo "   - POST /api/events"
echo "   - GET  /api/players"
echo ""
echo "⚠️  Nota: Los endpoints de jugador (/api/players/me/*)"
echo "   requieren un token de usuario con rol 'player'."
echo ""
echo "Para probar manualmente usa:"
echo "export TOKEN=\"$TOKEN\""
echo 'curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/dashboard/stats'
