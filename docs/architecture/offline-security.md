# Seguridad Offline — PRO GATEWAY POS

## 1. Visión General

La seguridad offline protege datos almacenados localmente y asegura que solo usuarios autorizados puedan operar el POS sin Internet.

## 2. Autenticación Offline

### Estrategia: Sesión Persistente con Validación Periódica

**NO se guardan passwords.**
**Se guarda el token de Sanctum en localStorage.**

### Flujo

```
ONLINE:
  1. Login: email + password → Sanctum token
  2. Token guardado en localStorage
  3. Token validado con cada request

OFFLINE:
  1. Token existe en localStorage
  2. Servidor no disponible para validar
  3. Se permite acceso si:
     a. Token existe
     b. session_granted_at < 7 días
     c. device_id coincide
  4. Operaciones se marcan como offline
```

### States de Sesión

| Estado | Descripción | Acciones Permitidas |
|--------|------------|-------------------|
| `AUTHENTICATED_ONLINE` | Token validado con servidor | Todas |
| `AUTHENTICATED_OFFLINE` | Token existe, no validado | Vender, consultar |
| `SESSION_EXPIRED` | Token > 7 días sin validación | Ninguna (re-login) |
| `TOKEN_REVOKED` | Health check retorna 401 | Ninguna (re-login) |

### Datos Guardados

```typescript
// localStorage
{
  auth_token: "1|abc...",          // Sanctum token
  auth_user: {                     // Metadata del usuario
    id: 1,
    name: "María",
    email: "maria@progateway.mx",
    role: "cashier"
  },
  device_id: "uuid-device-001",   // Identificador del dispositivo
  session_granted_at: "2025-01-15T10:30:00Z"
}
```

### Datos NO Guardados

- ❌ Password (nunca en texto plano ni hash)
- ❌ API keys del servidor
- ❌ Tokens de otros usuarios
- ❌ Datos sensibles del negocio

## 3. Token Management

### Sanctum Token

```
Formato: "1|abc123def456..."
Generado por: Laravel Sanctum
Vida útil: indefinida en servidor, pero se valida periódicamente
Revocación: POST /api/v1/auth/logout elimina el token
```

### Expiración Offline

```
Si el token tiene > 7 días sin validación con el servidor:
  → Cerrar sesión automáticamente
  → Mostrar: "Sesión expirada — reconéctese"
  → Razón: preventivo contra tokens comprometidos
```

### Re-login

```
Cuando se requiere re-login:
  1. Mostrar formulario de login
  2. Si online: login normal contra servidor
  3. Si offline: mostrar "Se requiere Internet para iniciar sesión"
  4. El catálogo local persiste (read-only hasta sync)
```

## 4. Device Identity

### Generación

```typescript
function getDeviceId(): string {
  const stored = localStorage.getItem('device_id')
  if (stored) return stored

  const deviceId = crypto.randomUUID()
  localStorage.setItem('device_id', deviceId)
  return deviceId
}
```

### Características

| Aspecto | Estrategia |
|---------|-----------|
| Generación | `crypto.randomUUID()` en primer uso |
| Persistencia | `localStorage` — sobrevive reinicios |
| Estabilidad | Una vez generado, NO cambia |
| Sensibilidad | NO es sensible (es solo un ID) |
| Uso | Se envía en cada operación push |

### Uso en Auditoría

```
Cada operación offline incluye:
{
  device_id: "uuid-device-001",
  user_id: 1,
  ...
}

Servidor puede:
- Rastrear qué dispositivo generó qué venta
- Detectar problemas de sync por dispositivo
- Auditar acciones por dispositivo
```

## 5. Datos Locales

### Qué se Almacena

| Dato | Sensible | Acción Logout | Acción Reset |
|------|----------|---------------|--------------|
| auth_token | ⚠️ SÍ | Eliminar | Eliminar |
| auth_user | NO | Eliminar | Eliminar |
| device_id | NO | Mantener | Eliminar |
| products | NO | Mantener | Eliminar |
| sales | ⚠️ Parcial | Mantener | Eliminar |
| sync_queue | NO | Mantener | Eliminar |
| app_state | NO | Mantener | Eliminar |

### Al Cerrar Sesión

```typescript
async function secureLogout() {
  // 1. Notificar al servidor (si online)
  if (isOnline) {
    await api.post('/auth/logout')
  }

  // 2. Limpiar datos de sesión
  localStorage.removeItem('auth_token')
  localStorage.removeItem('auth_user')

  // 3. NO limpiar:
  //    - device_id (persiste)
  //    - catálogo local (persiste, read-only)
  //    - sync_queue (pendiente)
  //    - ventas offline (pendiente de sync)
}
```

### Al Resetear Dispositivo

```
1. Eliminar TODO el storage local
2. El servidor conserva:
   - Ventas sincronizadas ✅
   - Catálogo completo ✅
   - Auditoría ✅
3. Ventas NO sincronizadas se pierden (raro)
4. Al重新登录:
   - Full resync descarga catálogo
   - Dispositivo nuevo con nuevo device_id
```

## 6. Rate Limiting Offline

### En el Servidor

```
POST /api/v1/auth/login:
  - 5 intentos por minuto por IP + email
  - Bloqueo: 15 minutos después de 5 fallos

POST /api/v1/sync/push:
  - 10 requests por minuto por token
  - 100 operaciones por batch

GET /api/v1/sync/pull:
  - 30 requests por minuto por token
```

### En el Dispositivo

```
NO hay rate limiting local.
Razón: el dispositivo es confiable (es el POS del negocio)
El cajero es el usuario autorizado
Rate limiting innecesario offline
```

## 7. Validación

### Server-Side SIEMPRE

```
Toda operación push se valida en el servidor:
  - UUID format válido
  - Entity type válido
  - Payload schema válido
  - Stock suficiente
  - Caja abierta
  - Permisos del usuario
  - Datos consistentes

NUNCA confiar en el frontend para validación de seguridad.
```

### Client-Side para UX

```
El frontend valida para mejorar UX:
  - Campos requeridos
  - Formato de precios
  - Permisos de UI (mostrar/ocultar botones)
  - Pero NUNCA para seguridad
```

## 8. Protección de Datos

### Passwords

```
NUNCA:
  - Guardar passwords en localStorage
  - Guardar passwords en SQLite
  - Enviar passwords en texto plano
  - Loggear passwords

SIEMPRE:
  - bcrypt hash en servidor
  - Sanctum token para autenticación
  - Token por sesión
```

### Tokens

```
NUNCA:
  - Guardar tokens en URL
  - Loggear tokens completos
  - Enviar tokens por WebSocket sin TLS

SIEMPRE:
  - Token en Authorization header
  - HTTPS en producción
  - Token por sesión
  - Revocación al logout
```

### Datos de Negocio

```
NUNCA:
  - Compartir datos entre negocios
  - Almacenar datos innecesarios
  - Sincronizar datos sensibles innecesariamente

SIEMPRE:
  - Un solo business_id por dispositivo
  - Solo datos necesarios para operar
  - Backup en servidor
```

## 9. Auditoría

### Log de Acciones Críticas

```sql
-- En PostgreSQL (servidor)
CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  business_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id VARCHAR(100),
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Acciones Auditadas

| Acción | Descripción |
|--------|------------|
| `auth.login` | Login exitoso |
| `auth.login_failed` | Login fallido |
| `auth.logout` | Logout |
| `sale.created` | Venta creada |
| `sale.cancelled` | Venta cancelada |
| `product.created` | Producto creado |
| `product.updated` | Producto actualizado |
| `product.deactivated` | Producto desactivado |
| `inventory.adjusted` | Inventario ajustado |
| `cash.opened` | Caja abierta |
| `cash.closed` | Caja cerrada |
| `sync.push` | Sync push realizado |
| `sync.conflict` | Conflicto detectado |

### Offline Audit

```
Las ventas offline se auditán:
  - Al crear: action = 'sale.created_offline'
  - Al sync: action = 'sale.synced'
  - device_id se registra para trazabilidad
```

## 10. PWA Security

### Service Worker

```
NO cachear:
  - /api/v1/auth/* (tokens)
  - /api/v1/sync/* (operaciones sensibles)
  - Cualquier respuesta con Authorization header

SI cachear:
  - App shell (HTML, CSS, JS)
  - Assets estáticos
  - SQLite WASM
  - Respuestas de catálogo (sin datos sensibles)
```

### HTTPS

```
En producción:
  - SIEMPRE HTTPS
  - HSTS header
  - TLS 1.2+

En desarrollo:
  - localhost permitido sin HTTPS
  - Proxy de Vite maneja esto
```

### Content Security Policy

```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
img-src 'self' data:;
connect-src 'self' http://localhost:8000;
worker-src 'self';
```
