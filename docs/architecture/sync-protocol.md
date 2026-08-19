# Protocolo de Sincronización — PRO GATEWAY POS

## Visión General

El sistema de sincronización conecta el storage local (SQLite en el dispositivo) con la base de datos remota (PostgreSQL en el servidor).

```
┌──────────────┐                    ┌──────────────┐
│   LOCAL       │                    │   SERVIDOR    │
│               │                    │               │
│  SQLite/WASM  │  ──PUSH──►        │  PostgreSQL   │
│  + OPFS       │                    │  + Laravel    │
│               │  ◄──PULL──        │               │
│  sync_queue   │                    │  sync_ops     │
│               │                    │               │
└──────────────┘                    └──────────────┘
```

## Endpoints

### POST /api/v1/sync/push

Envía operaciones pendientes del local al servidor.

**Request:**
```json
{
  "operations": [
    {
      "id": "uuid-local-001",
      "type": "sale",
      "operation": "create",
      "payload": {
        "id": "uuid-venta-001",
        "user_id": 1,
        "cash_session_id": 1,
        "customer_id": null,
        "subtotal": 56.00,
        "discount": 0,
        "tax": 0,
        "total": 56.00,
        "status": "completed",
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
            "amount": 100.00,
            "reference": null
          }
        ]
      },
      "created_at": "2025-01-15T10:30:00Z"
    }
  ]
}
```

**Response 200:**
```json
{
  "status": "ok",
  "processed": 1,
  "results": [
    {
      "id": "uuid-local-001",
      "server_id": 1234,
      "status": "synced",
      "synced_at": "2025-01-15T10:30:05Z"
    }
  ]
}
```

**Response 409 (conflicto):**
```json
{
  "status": "conflict",
  "results": [
    {
      "id": "uuid-local-001",
      "status": "conflict",
      "reason": "Insufficient stock",
      "server_version": {
        "stock": 2
      }
    }
  ]
}
```

### GET /api/v1/sync/pull

Obtiene cambios del servidor hacia el local.

**Request:**
```
GET /api/v1/sync/pull?cursor=2025-01-15T10:00:00Z&type=product
```

**Response 200:**
```json
{
  "status": "ok",
  "changes": [
    {
      "id": "uuid-producto-001",
      "type": "product",
      "operation": "update",
      "payload": {
        "id": "uuid-producto-001",
        "name": "Coca-Cola 600ml",
        "price_sale": 20.00
      },
      "updated_at": "2025-01-15T10:15:00Z"
    }
  ],
  "next_cursor": "2025-01-15T10:15:00Z",
  "has_more": false
}
```

### GET /api/v1/sync/status

Verifica estado del servidor y cola pendiente.

**Response 200:**
```json
{
  "status": "ok",
  "server_time": "2025-01-15T10:30:00Z",
  "pending_sync": 5,
  "last_sync": "2025-01-15T10:25:00Z"
}
```

## Tipos de Operación

| Tipo | Operación | Descripción |
|------|-----------|-------------|
| sale | create | Nueva venta |
| sale | update | Actualizar venta (cancelación, devolución) |
| product | create | Nuevo producto |
| product | update | Actualizar producto |
| product | delete | Desactivar producto |
| inventory | update | Movimiento de inventario |
| cash | create | Movimiento de caja |
| purchase | create | Nueva compra |
| category | create | Nueva categoría |
| category | update | Actualizar categoría |

## Estados de la Cola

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
                          │       │ max attempts
                          ▼       ▼
                     ┌─────────┐
                     │ CONFLICT│
                     └─────────┘
```

### PENDING
Operación creada, esperando sync.

### SYNCING
Operación siendo enviada al servidor.

### SYNCED
Servidor confirmó接收. Operación completada.

### FAILED
Error en envío. Se reintentará.

### CONFLICT
Conflicto detectado. Requiere intervención.

## Idempotencia

### Mecanismo: UUID como Idempotency Key

Cada operación local tiene un UUID único:

```
sync_operation.id = uuid-generado-localmente
sale.id = uuid-generado-localmente
```

El servidor:
1. Recibe la operación con su UUID
2. Verifica si ya procesó ese UUID
3. Si ya procesó: retorna resultado anterior (no duplica)
4. Si no procesó: procesa y guarda el UUID

### Ejemplo

```
Local envía: POST /api/v1/sync/push
{
  "operations": [
    { "id": "uuid-001", "type": "sale", "payload": {...} }
  ]
}

Servidor procesa, guarda uuid-001 en sync_operations.

Local, por timeout, envía de nuevo:
{
  "operations": [
    { "id": "uuid-001", "type": "sale", "payload": {...} }
  ]
}

Servidor detecta uuid-001 ya procesado.
Retorna: "already processed", no crea venta duplicada.
```

## Reintentos con Backoff Exponencial

```
Intento 1: esperar 1 segundo
Intento 2: esperar 2 segundos
Intento 3: esperar 4 segundos
Intento 4: esperar 8 segundos
Intento 5: esperar 16 segundos
Intento 6: esperar 32 segundos
Intento 7+: esperar 60 segundos (máximo)
```

**Límite de reintentos:** 10 intentos
**Después de 10:** marcar como FAILED, notificar al usuario
**Reinicio manual:** usuario puede pulsar "Reintentar"

## Sincronización de Catálogo (Pull)

Cuando la app inicia online:

1. Obtener `sync_cursor` guardado localmente
2. GET `/api/v1/sync/pull?cursor={last_cursor}`
3. Aplicar cambios al SQLite local
4. Actualizar `sync_cursor`
5. Si `has_more`: repetir

**Cada 5 minutos (online):**
1. Health check
2. Si OK: pull de cambios recientes
3. Actualizar catálogo local

## Orden de Sincronización

IMPORTANTE: El orden importa para mantener integridad.

```
1. Categorías (PRIMERO - dependen productos)
2. Marcas
3. Unidades
4. Proveedores
5. Productos
6. Códigos de barras
7. Usuarios
8. Sesiones de caja
9. Ventas
10. Items de venta
11. Pagos
12. Movimientos de inventario
13. Movimientos de caja
14. Compras
```

Si hay dependencias (venta depende de producto):
- Si el producto no existe localmente: crearlo primero
- Si el producto está pendiente: crear orden temporal

## Manejo de Errores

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

## Métricas de Sync

La cola de sync debe registrar:

- Total de operaciones pendientes
- Total sincronizadas hoy
- Total de conflictos
- Tiempo promedio de sync
- Tasa de éxito
- Última sincronización exitosa
