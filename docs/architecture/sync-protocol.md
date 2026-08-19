# Protocolo de Sincronización — PRO GATEWAY POS

## 1. Visión General

El sistema de sincronización conecta el storage local (SQLite en el dispositivo) con la base de datos remota (PostgreSQL en el servidor).

```
┌──────────────┐                         ┌──────────────┐
│   LOCAL       │                         │   SERVIDOR    │
│               │                         │               │
│  SQLite/WASM  │  ──PUSH──►             │  PostgreSQL   │
│  + OPFS       │                         │  + Laravel    │
│               │  ◄──PULL──             │               │
│  sync_queue   │                         │  sync_operations│
│               │                         │               │
└──────────────┘                         └──────────────┘
```

**Dirección del flujo:**
- **PUSH:** Local → Server (ventas offline, operaciones locales)
- **PULL:** Server → Local (cambios de catálogo)

**NO hay双向 sync de ventas.** El cliente propone, el servidor acepta o rechaza.

## 2. Endpoints

### POST /api/v1/sync/push

Envía operaciones pendientes del local al servidor.

**Request:**
```json
{
  "operations": [
    {
      "id": "uuid-operation-001",
      "entity_type": "sale",
      "operation": "create",
      "payload": {
        "id": "uuid-venta-001",
        "device_id": "uuid-device-001",
        "user_id": 1,
        "cash_session_id": 1,
        "subtotal": 56.00,
        "discount": 0,
        "tax": 0,
        "total": 56.00,
        "status": "completed",
        "created_at_local": "2025-01-15T10:30:00Z",
        "items": [
          {
            "product_id": "uuid-producto-001",
            "quantity": 2,
            "unit_price": 18.00,
            "discount": 0,
            "total": 36.00
          }
        ],
        "payments": [
          {
            "method": "cash",
            "amount": 56.00,
            "reference": null
          }
        ]
      },
      "created_at": "2025-01-15T10:30:00Z"
    }
  ]
}
```

**Response 200 (éxito):**
```json
{
  "status": "ok",
  "processed": 1,
  "results": [
    {
      "id": "uuid-operation-001",
      "server_id": 1234,
      "status": "synced",
      "synced_at": "2025-01-15T10:30:05Z"
    }
  ]
}
```

**Response 207 (parcial):**
```json
{
  "status": "partial",
  "processed": 1,
  "results": [
    {
      "id": "uuid-operation-001",
      "status": "synced",
      "server_id": 1234,
      "synced_at": "2025-01-15T10:30:05Z"
    },
    {
      "id": "uuid-operation-002",
      "status": "conflict",
      "reason": "insufficient_stock",
      "server_state": { "stock": 2 },
      "requested": { "quantity": 5 }
    }
  ]
}
```

**Response 401:**
```json
{
  "message": "Unauthenticated"
}
```

**Response 413 (payload too large):**
```json
{
  "message": "Payload excede el límite de 1MB"
}
```

### GET /api/v1/sync/pull

Obtiene cambios del servidor hacia el local.

**Request:**
```
GET /api/v1/sync/pull?cursor=1234
```

**Response 200:**
```json
{
  "status": "ok",
  "changes": [
    {
      "entity_type": "product",
      "operation": "update",
      "entity_id": "uuid-producto-001",
      "payload": {
        "id": "uuid-producto-001",
        "name": "Coca-Cola 600ml",
        "sale_price": 22.00,
        "stock": 8
      },
      "sync_version": 1235,
      "updated_at": "2025-01-15T10:15:00Z"
    }
  ],
  "next_cursor": 1235,
  "has_more": false,
  "catalog_version": 1235
}
```

**Response 200 (vacío):**
```json
{
  "status": "ok",
  "changes": [],
  "next_cursor": 1234,
  "has_more": false,
  "catalog_version": 1234
}
```

### GET /api/v1/sync/status

Health check y estado del servidor.

**Request:**
```
GET /api/v1/sync/status
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "status": "ok",
  "server_time": "2025-01-15T10:30:00Z",
  "catalog_version": 1234,
  "pending_push": 5,
  "last_sync": "2025-01-15T10:25:00Z"
}
```

**Response 401:**
```json
{
  "message": "Unauthenticated"
}
```
→ Token expirado/revocado → cerrar sesión

## 3. Tipos de Operación

| Tipo | Operación | Descripción | Requiere Validación Server |
|------|-----------|-------------|---------------------------|
| sale | create | Nueva venta | ✅ Stock, caja |
| sale | update | Cancelar venta | ✅ Estado, caja |
| product | create | Nuevo producto | ✅ SKU único, barcode |
| product | update | Actualizar producto | ✅ Datos |
| product | delete | Desactivar producto | ✅ Estado |
| category | create | Nueva categoría | ✅ Nombre único |
| category | update | Actualizar categoría | ✅ Datos |
| brand | create | Nueva marca | ✅ Nombre único |
| brand | update | Actualizar marca | ✅ Datos |
| inventory | update | Movimiento inventario | ✅ Stock |
| cash | create | Movimiento de caja | ✅ Sesión abierta |
| cash_session | create | Apertura de caja | ✅ Sin sesión abierta |
| cash_session | update | Cierre de caja | ✅ Sesión abierta |

## 4. Estados de la Cola

```
┌─────────┐    push     ┌─────────┐   OK    ┌─────────┐
│ PENDING │───────────►│ SYNCING │───────►│ SYNCED  │
└─────────┘            └─────────┘         └─────────┘
                          │    │
                          │    │ error
                          │    ▼
                          │  ┌─────────┐
                          │  │ FAILED  │
                          │  └─────────┘
                          │       │
                          │       │ max attempts (10)
                          │       ▼
                          │  ┌─────────┐
                          │  │  DEAD   │
                          │  └─────────┘
                          │
                          │ 409 conflict
                          ▼
                     ┌──────────┐
                     │ CONFLICT │
                     └──────────┘
```

### PENDING

Operación creada localmente, esperando sync.

- Se crea cuando: venta offline, producto creado offline
- Se procesa: en orden FIFO
- Timeout: sin límite (espera infinita)

### SYNCING

Operación siendo enviada al servidor.

- Timeout: 30 segundos
- Si timeout: marcar FAILED, incrementar attempts
- Solo una sync activa a la vez (no paralela)

### SYNCED

Servidor confirmó recepción. Operación completada.

- Se conserva: 7 días para referencia
- Después de 7 días: se limpia automáticamente
- Consultable para historial

### FAILED

Error en envío. Se reintentará.

- Reintentos: backoff exponencial (1s, 2s, 4s, 8s, 16s, 32s, 60s)
- Max intentos: 10
- Después de 10: marcar DEAD

### DEAD

Demasiados intentos fallidos. Requiere intervención manual.

- Botón: "Reintentar ahora"
- Resetear attempts a 0
- Volver a FAILED para reintento

### CONFLICT

Conflicto detectado. Requiere resolución.

- Stock insuficiente
- Caja cerrada
- Categoría eliminada
- Requiere: intervención del admin
- La venta local se CONSERVA (no se borra)

## 5. Idempotency

### Mecanismo: UUID como Idempotency Key

Cada operación local tiene un UUID único que actúa como idempotency key.

```
sync_operation.id = uuid-generado-localmente
sale.id = uuid-generado-localmente
```

### En PostgreSQL

```sql
CREATE TABLE sync_operations (
    id BIGSERIAL PRIMARY KEY,
    local_id UUID NOT NULL UNIQUE,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(100) NOT NULL,
    operation VARCHAR(20) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_sync_local_id ON sync_operations(local_id);
```

### Flujo de Idempotencia

```
1. Venta offline crea UUID = "abc-123"
2. Venta se guarda en SQLite con id = "abc-123"
3. Se agrega a sync_queue: operation_id = "abc-123"
4. Push al servidor: { id: "abc-123", ... }
5. Servidor verifica: ¿ya existe operación "abc-123"?
   - NO: procesar, guardar, retornar "synced"
   - SÍ: retornar "already processed" (no duplica)
```

### Garantía

**Una operación con UUID X siempre produce exactamente un resultado en el servidor.**

Si el cliente envía la misma operación 10 veces (timeout, retry, crash), el servidor:
- Procesa la primera vez
- Retorna el resultado缓存ado las siguientes veces
- **NUNCA crea duplicados**

## 6. Reintentos con Backoff Exponencial

```
Intento 1: esperar 1s
Intento 2: esperar 2s
Intento 3: esperar 4s
Intento 4: esperar 8s
Intento 5: esperar 16s
Intento 6: esperar 32s
Intento 7+: esperar 60s (máximo)
```

**Límite de reintentos:** 10
**Después de 10:** marcar como DEAD
**Reinicio manual:** usuario puede pulsar "Reintentar"

### Reset de Reintentos

```
Al fallar un push:
  1. Marcar como FAILED
  2. Incrementar attempts
  3. Calcular next_retry_at = now() + backoff
  4. Programar reintento

Al reiniciar manualmente:
  1. Marcar todas las FAILED/DEAD como PENDING
  2. Resetear attempts = 0
  3. Reintentar inmediatamente
```

## 7. Sincronización de Catálogo (Pull)

### Initial Sync

```
1. Login online
2. GET /api/v1/sync/pull?cursor=0
3. Recibir primer batch de cambios
4. Aplicar al SQLite local
5. Guardar next_cursor
6. Si has_more: repetir
7. Cuando no hay más: catalog_synced = true
8. App lista para offline
```

### Incremental Pull

```
Cada 5 minutos (online):
  1. Health check: GET /api/v1/sync/status
  2. Si OK: GET /api/v1/sync/pull?cursor={last_cursor}
  3. Aplicar cambios al SQLite
  4. Actualizar cursor
  5. Si has_more: repetir
```

### Full Resync

```
1. Confirmar con usuario
2. Eliminar tablas locales (excepto app_state)
3. Resetear cursor = 0
4. Ejecutar initial sync
5. Recrear schema si es necesario
```

## 8. Orden de Sincronización

**IMPORTANTE:** El orden importa para mantener integridad referencial.

### Pull (Server → Local)

```
1. Categorías      (PRIMERO — dependen productos)
2. Marcas
3. Unidades
4. Proveedores
5. Productos
6. Códigos de barras
7. Usuarios (solo metadata)
```

### Push (Local → Server)

```
1. cash_session (apertura)
2. cash_movements
3. inventory_movements
4. sales
5. sale_items
6. payments
7. cash_session (cierre)
8. products (edits admin)
9. categories (edits admin)
10. brands (edits admin)
```

### Dependencias

Si hay dependencias (venta depende de producto):
- Si el producto existe localmente: crear venta normalmente
- Si el producto NO existe localmente: usar datos del payload
- Si el producto está pendiente de sync: crear orden temporal

## 9. Manejo de Errores

### Error de Red

```
Status: FAILED
Retry: Sí (backoff)
Log: "Network error"
```

### Error 401 (Unauthorized)

```
Status: FAILED
Retry: No
Log: "Token expired"
Acción: Solicitar re-login al usuario
```

### Error 409 (Conflict)

```
Status: CONFLICT
Retry: No
Log: "Conflict detected"
Acción: Notificar al admin para resolución manual
```

### Error 422 (Validation)

```
Status: FAILED
Retry: No
Log: "Validation error"
Acción: Registrar error, notificar al usuario
```

### Error 500 (Server)

```
Status: FAILED
Retry: Sí (backoff)
Log: "Server error"
```

### Error 413 (Payload Too Large)

```
Status: FAILED
Retry: No (reducir payload)
Log: "Payload too large"
Acción: Dividir operaciones en batches más pequeños
```

### Error 429 (Rate Limited)

```
Status: FAILED
Retry: Sí (esperar 60s)
Log: "Rate limited"
```

## 10. Métricas de Sync

La cola de sync debe registrar:

| Métrica | Descripción |
|---------|-------------|
| Total pending | Operaciones esperando sync |
| Total synced hoy | Operaciones sincronizadas hoy |
| Total conflict | Conflictos detectados |
| Tiempo promedio sync | Tiempo promedio de sync |
| Tasa de éxito | % de operaciones exitosas |
| Última sync exitosa | Timestamp |
| Storage usado | MB en SQLite |

### Dashboard de Sync

```
┌───────────────────────────────────────────┐
│         ESTADO DE SINCRONIZACIÓN          │
├───────────────────────────────────────────┤
│                                           │
│  Estado: 🟢 ONLINE                       │
│  Última sync: hace 2 minutos             │
│                                           │
│  Pendientes: 0 operaciones               │
│  Sincronizadas hoy: 47 operaciones       │
│  Conflictos: 0                           │
│                                           │
│  Storage: 2.3 MB / 50 MB (4.6%)         │
│  Productos locales: 234                  │
│  Ventas locales: 47                     │
│                                           │
└───────────────────────────────────────────┘
```

## 11. Seguridad del Protocolo

### Autenticación

```
Todas las requests de sync requieren:
  Authorization: Bearer {sanctum_token}

El token se valida en cada request.
Si 401: cerrar sesión, solicitar re-login.
```

### Rate Limiting

```
POST /api/v1/sync/push:
  - 10 requests por minuto por IP
  - 100 operaciones por batch

GET /api/v1/sync/pull:
  - 30 requests por minuto por IP

GET /api/v1/sync/status:
  - 60 requests por minuto por IP
```

### Validación Server-Side

```
TODO el push se valida en el servidor:
  - UUID format
  - Entity type válido
  - Payload schema válido
  - Stock suficiente
  - Caja abierta
  - Permisos del usuario
  - Datos consistentes
```

### Auditoría

```
Cada sync push exitoso registra:
  - user_id
  - device_id
  - entity_type
  - operation
  - synced_at
  - ip_address

En audit_logs para trazabilidad.
```

## 12. Batch Processing

### Push Batch

```
Máximo 20 operaciones por request.

Si hay 45 operaciones pendientes:
  Batch 1: operaciones 1-20
  Batch 2: operaciones 21-40
  Batch 3: operaciones 41-45

Cada batch se envía secuencialmente.
Si un batch falla: se reintenta ese batch.
```

### Pull Batch

```
El servidor retorna cambios en batches de hasta 100.

Si hay 350 cambios:
  Batch 1: cambios 1-100 (next_cursor = 100)
  Batch 2: cambios 101-200 (next_cursor = 200)
  Batch 3: cambios 201-300 (next_cursor = 300)
  Batch 4: cambios 301-350 (next_cursor = 350, has_more = false)
```
